import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "docs/screenshots");
const port = 3456;
const base = `http://127.0.0.1:${port}`;

async function waitForReady(child) {
  let log = "";
  child.stdout.on("data", (buf) => {
    log += buf.toString();
  });
  child.stderr.on("data", (buf) => {
    log += buf.toString();
  });
  const started = Date.now();
  while (Date.now() - started < 30000) {
    if (child.exitCode != null) throw new Error(`server exited ${child.exitCode}\n${log}`);
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`server did not start\n${log}`);
}

const env = { ...process.env, OPENAI_API_KEY: "" };
delete env.PARLOR_STORE;
delete env.UPSTASH_REDIS_REST_URL;
delete env.UPSTASH_REDIS_REST_TOKEN;
delete env.KV_REST_API_URL;
delete env.KV_REST_API_TOKEN;

const server = spawn("npx", ["next", "start", "-p", String(port), "-H", "127.0.0.1"], {
  cwd: root,
  env,
  stdio: ["ignore", "pipe", "pipe"],
});

try {
  await waitForReady(server);
  await mkdir(out, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/local/bin/google-chrome"].find(
    (candidate) => candidate && existsSync(candidate),
  ),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const mobile = {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    };
    const page = await browser.newPage();
    await page.setViewport(mobile);
    await page.goto(base, { waitUntil: "networkidle0" });
    await page.waitForSelector("[data-testid='banner']");
    await page.screenshot({ path: path.join(out, "library-mobile.png") });

    const desk = await browser.newPage();
    await desk.setViewport({ width: 1280, height: 860, deviceScaleFactor: 1 });
    await desk.goto(base, { waitUntil: "networkidle0" });
    await desk.waitForSelector("[data-testid='puzzle-beer-at-the-gate']");
    await desk.screenshot({ path: path.join(out, "library-desktop.png") });
    await desk.close();

    await page.type("[data-testid='name-input']", "Alex");
    await page.click("[data-testid='play-glass-of-water']");
    await page.waitForSelector("[data-testid='ask-input']");
    await page.screenshot({ path: path.join(out, "play-mobile.png") });

    await page.click("[data-testid='hint']");
    await page.waitForSelector(".hint");
    await page.screenshot({ path: path.join(out, "hint-mobile.png") });

    const code = await page.$eval("[data-testid='room-code']", (el) => el.textContent.trim());
    const friendContext = await browser.createBrowserContext();
    const friend = await friendContext.newPage();
    await friend.setViewport(mobile);
    await friend.goto(`${base}/?room=${code}`, { waitUntil: "networkidle0" });
    await friend.waitForSelector("[data-testid='room-name']");
    await friend.type("[data-testid='room-name']", "Sam");
    await friend.click("[data-testid='join-table']");
    await friend.waitForSelector(".hint");
    await friend.screenshot({ path: path.join(out, "friend-mobile.png") });

    await page.click("[data-testid='give-up']");
    await page.waitForSelector("[data-testid='confirm-give-up']");
    await page.click("[data-testid='confirm-give-up']");
    await page.waitForSelector("[data-testid='solution']");
    await page.$eval("[data-testid='solution']", (el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: path.join(out, "solved-mobile.png") });

    await friend.reload({ waitUntil: "networkidle0" });
    await friend.waitForSelector("[data-testid='solution']");
    await friend.$eval("[data-testid='solution']", (el) => el.scrollIntoView({ block: "center" }));
    const samSees = await friend.$eval("[data-testid='solution']", (el) => el.textContent);
    if (!samSees.includes("hiccups")) throw new Error("friend did not see the solution");
    await friend.screenshot({ path: path.join(out, "friend-solved-mobile.png") });
    console.log("shots ok", code);
  } finally {
    await browser.close();
  }
} finally {
  server.kill("SIGTERM");
}
