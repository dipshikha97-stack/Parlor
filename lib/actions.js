import crypto from "node:crypto";
import { answerQuestion, assertCanPlay, inventPuzzle, judgeGuess, requirePlayer, takeHint } from "./host.js";
import { llmConfig } from "./llm.js";
import { HostError, cleanName, cleanPlayerId, normalizeCode, projectPuzzle, projectRoom } from "./logic.js";
import { SEEDS } from "./puzzles.js";
import {
  listGenerated,
  mutateRoom,
  overLimit,
  putNewRoom,
  readRoom,
  saveGenerated,
  storeStatus,
} from "./store.js";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode() {
  let code = "";
  for (let i = 0; i < 5; i += 1) code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return code;
}

function newPlayer(name) {
  return {
    id: crypto.randomBytes(16).toString("hex"),
    name,
    joinedAt: new Date().toISOString(),
  };
}

export async function findPuzzle(id) {
  const seed = SEEDS.find((puzzle) => puzzle.id === id);
  if (seed) return seed;
  const generated = await listGenerated();
  return generated.find((puzzle) => puzzle.id === id) || null;
}

async function mustPuzzle(id) {
  const puzzle = await findPuzzle(id);
  if (!puzzle) throw new HostError("That story isn't on the shelf.", 404);
  return puzzle;
}

async function mustRoom(code) {
  if (!normalizeCode(code)) throw new HostError("No table with that code.", 404);
  const room = await readRoom(code);
  if (!room) throw new HostError("No table with that code.", 404);
  return room;
}

function shown(room, puzzle, playerId) {
  const body = projectRoom(room, puzzle, playerId);
  body.ai = llmConfig().enabled;
  return body;
}

export function health() {
  const cfg = llmConfig();
  const store = storeStatus();
  return {
    ok: true,
    ai: cfg.enabled,
    model: cfg.enabled ? cfg.model : null,
    store: store.kind,
    durable: store.durable,
    aiMessage: cfg.enabled
      ? `The host is answering with ${cfg.model}.`
      : "No API key on this server. You can still read, hint, reveal, and share a room. Answering and inventing need OPENAI_API_KEY.",
    storeMessage: store.warning,
  };
}

export async function listPuzzles() {
  const generated = await listGenerated();
  return { puzzles: [...generated, ...SEEDS].map(projectPuzzle) };
}

export async function generatePuzzle({ ip }) {
  if (await overLimit(ip, "gen", 8, 60 * 60)) {
    throw new HostError("The host needs a rest. Try inventing again later.", 429);
  }
  const existing = [...SEEDS, ...(await listGenerated())];
  const puzzle = await inventPuzzle(existing);
  await saveGenerated(puzzle);
  return { puzzle: projectPuzzle(puzzle) };
}

export async function openRoom({ puzzleId, name }) {
  const clean = cleanName(name);
  if (!clean) throw new HostError("Tell the host what to call you.", 400);
  const puzzle = await mustPuzzle(String(puzzleId || ""));
  const player = newPlayer(clean);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const room = {
      code: makeCode(),
      puzzleId: puzzle.id,
      createdAt: new Date().toISOString(),
      hintLevel: 0,
      revealed: false,
      solvedBy: null,
      revealedBy: null,
      players: [player],
      log: [],
    };
    if (await putNewRoom(room)) {
      return { playerId: player.id, room: shown(room, puzzle, player.id) };
    }
  }
  throw new HostError("Couldn't open a table. Try again.", 503);
}

export async function viewRoom({ code, playerId }) {
  const room = await mustRoom(code);
  const puzzle = await mustPuzzle(room.puzzleId);
  return shown(room, puzzle, cleanPlayerId(playerId));
}

export async function joinRoom({ code, name }) {
  const clean = cleanName(name);
  if (!clean) throw new HostError("Tell the host what to call you.", 400);
  const player = newPlayer(clean);
  const room = await mutateRoom(code, (current) => {
    if (current.players.length >= 16) throw new HostError("This table is full.", 409);
    current.players.push(player);
  });
  const puzzle = await mustPuzzle(room.puzzleId);
  return { playerId: player.id, room: shown(room, puzzle, player.id) };
}

export async function ask({ code, playerId, question, ip }) {
  if (await overLimit(ip, "q", 40, 10 * 60)) {
    throw new HostError("Too many questions. Give it a minute.", 429);
  }
  const id = cleanPlayerId(playerId);
  const existing = await mustRoom(code);
  const player = requirePlayer(existing, id);
  assertCanPlay(existing);
  const puzzle = await mustPuzzle(existing.puzzleId);
  const judged = await answerQuestion(puzzle, question);
  const room = await mutateRoom(code, (current) => {
    requirePlayer(current, id);
    assertCanPlay(current);
    current.log.push({
      type: "question",
      name: player.name,
      text: judged.question,
      answer: judged.answer,
      at: new Date().toISOString(),
    });
  });
  return shown(room, puzzle, id);
}

export async function submitGuess({ code, playerId, guess, ip }) {
  if (await overLimit(ip, "g", 20, 10 * 60)) {
    throw new HostError("Too many guesses. Give it a minute.", 429);
  }
  const id = cleanPlayerId(playerId);
  const existing = await mustRoom(code);
  const player = requirePlayer(existing, id);
  if (existing.revealed) throw new HostError("This story is already open.", 409);
  const puzzle = await mustPuzzle(existing.puzzleId);
  const judged = await judgeGuess(puzzle, guess);
  const room = await mutateRoom(code, (current) => {
    requirePlayer(current, id);
    if (current.revealed) throw new HostError("This story is already open.", 409);
    current.log.push({
      type: "guess",
      name: player.name,
      text: judged.guess,
      correct: judged.correct,
      feedback: judged.feedback,
      at: new Date().toISOString(),
    });
    if (judged.correct) {
      current.revealed = true;
      current.solvedBy = { name: player.name };
      current.revealedBy = { name: player.name, how: "guess" };
    }
  });
  return shown(room, puzzle, id);
}

export async function giveHint({ code, playerId }) {
  const id = cleanPlayerId(playerId);
  const existing = await mustRoom(code);
  const puzzle = await mustPuzzle(existing.puzzleId);
  const room = await mutateRoom(code, (current) => {
    const player = requirePlayer(current, id);
    if (current.revealed) throw new HostError("This story is already open.", 409);
    takeHint(puzzle, current, player.name);
  });
  return shown(room, puzzle, id);
}

export async function revealStory({ code, playerId }) {
  const id = cleanPlayerId(playerId);
  const existing = await mustRoom(code);
  const puzzle = await mustPuzzle(existing.puzzleId);
  const room = await mutateRoom(code, (current) => {
    const player = requirePlayer(current, id);
    if (current.revealed) throw new HostError("This story is already open.", 409);
    current.revealed = true;
    current.revealedBy = { name: player.name, how: "giveup" };
    current.log.push({
      type: "system",
      text: `${player.name} gave up. The story is open.`,
      at: new Date().toISOString(),
    });
  });
  return shown(room, puzzle, id);
}
