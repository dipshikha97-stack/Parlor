import { Redis } from "@upstash/redis";
import { HostError, MEMORY_STORE_MESSAGE, normalizeCode } from "./logic.js";

const ROOM_TTL = 60 * 60 * 24 * 3;
const GENERATED_KEY = "puzzles:generated";

function clone(value) {
  if (value === null || typeof value !== "object") return value;
  return JSON.parse(JSON.stringify(value));
}

export class MemoryBackend {
  constructor() {
    this.map = new Map();
  }

  fresh(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.exp && entry.exp <= Date.now()) {
      this.map.delete(key);
      return null;
    }
    return entry;
  }

  async get(key) {
    const entry = this.fresh(key);
    return entry ? clone(entry.value) : null;
  }

  async set(key, value, opts = {}) {
    if (opts.nx && this.fresh(key)) return null;
    this.map.set(key, {
      value: clone(value),
      exp: opts.ex ? Date.now() + opts.ex * 1000 : 0,
    });
    return "OK";
  }

  async del(key) {
    this.map.delete(key);
    return 1;
  }

  async incr(key) {
    const entry = this.fresh(key);
    const next = (entry && typeof entry.value === "number" ? entry.value : 0) + 1;
    this.map.set(key, { value: next, exp: entry?.exp || 0 });
    return next;
  }

  async expire(key, seconds) {
    const entry = this.fresh(key);
    if (!entry) return 0;
    entry.exp = Date.now() + seconds * 1000;
    return 1;
  }
}

class RedisBackend {
  constructor(redis) {
    this.redis = redis;
  }

  get(key) {
    return this.redis.get(key);
  }

  set(key, value, opts = {}) {
    const args = {};
    if (opts.nx) args.nx = true;
    if (opts.ex) args.ex = opts.ex;
    if (opts.nx || opts.ex) return this.redis.set(key, value, args);
    return this.redis.set(key, value);
  }

  del(key) {
    return this.redis.del(key);
  }

  incr(key) {
    return this.redis.incr(key);
  }

  expire(key, seconds) {
    return this.redis.expire(key, seconds);
  }
}

export function redisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "").trim();
  if (!url && !token) return null;
  if (!url || !token) return { incomplete: true };
  return { url, token };
}

export function storeStatus() {
  if (process.env.PARLOR_STORE === "memory") {
    return { kind: "memory", durable: false, warning: null };
  }
  const env = redisConfig();
  if (env?.incomplete) {
    return {
      kind: "memory",
      durable: false,
      warning: "Redis is only half configured. Set both the REST URL and the token.",
    };
  }
  if (env) return { kind: "redis", durable: true, warning: null };
  return { kind: "memory", durable: false, warning: MEMORY_STORE_MESSAGE };
}

function memorySingleton() {
  if (!globalThis.__parlorMemory) globalThis.__parlorMemory = new MemoryBackend();
  return globalThis.__parlorMemory;
}

let backend = null;
let backendKey = "";

function getBackend() {
  const status = storeStatus();
  const env = redisConfig();
  const key = `${status.kind}:${env?.url || ""}`;
  if (backend && backendKey === key) return backend;
  if (status.kind === "redis" && env?.url) {
    backend = new RedisBackend(new Redis({ url: env.url, token: env.token }));
  } else {
    backend = memorySingleton();
  }
  backendKey = key;
  return backend;
}

export function resetForTests() {
  globalThis.__parlorMemory = new MemoryBackend();
  backend = null;
  backendKey = "";
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withLock(lockKey, fn) {
  const db = getBackend();
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const got = await db.set(lockKey, "1", { nx: true, ex: 8 });
    if (got) {
      try {
        return await fn();
      } finally {
        await db.del(lockKey);
      }
    }
    await delay(25 + attempt * 10);
  }
  throw new HostError("The table is busy. Try again.", 503);
}

function roomKey(code) {
  return `room:${code}`;
}

export async function readRoom(code) {
  const normalized = normalizeCode(code);
  if (!normalized) return null;
  return getBackend().get(roomKey(normalized));
}

export async function putNewRoom(room) {
  const ok = await getBackend().set(roomKey(room.code), room, { nx: true, ex: ROOM_TTL });
  return Boolean(ok);
}

export async function mutateRoom(code, fn) {
  const normalized = normalizeCode(code);
  if (!normalized) throw new HostError("No table with that code.", 404);
  return withLock(`lock:room:${normalized}`, async () => {
    const room = await getBackend().get(roomKey(normalized));
    if (!room) throw new HostError("No table with that code.", 404);
    await fn(room);
    await getBackend().set(roomKey(normalized), room, { ex: ROOM_TTL });
    return room;
  });
}

export async function listGenerated() {
  const value = await getBackend().get(GENERATED_KEY);
  return Array.isArray(value) ? value : [];
}

export async function saveGenerated(puzzle) {
  return withLock("lock:generated", async () => {
    const current = await getBackend().get(GENERATED_KEY);
    const list = Array.isArray(current) ? current : [];
    list.unshift(puzzle);
    const trimmed = list.slice(0, 100);
    await getBackend().set(GENERATED_KEY, trimmed);
    return trimmed;
  });
}

export async function overLimit(ip, action, max, windowSec) {
  const db = getBackend();
  const key = `rate:${action}:${String(ip || "local").slice(0, 64)}`;
  const count = Number(await db.incr(key));
  if (count === 1) await db.expire(key, windowSec);
  return count > max;
}
