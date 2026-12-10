export const NO_KEY_MESSAGE =
  "No API key on this server. You can still read, hint, reveal, and share a room. Answering and inventing need OPENAI_API_KEY.";

export const MEMORY_STORE_MESSAGE =
  "Rooms live in this server's memory, which is enough for two tabs on one computer. Vercel needs Upstash Redis so phones can share a table.";

export const ALLOWED_ANSWERS = [
  "Yes",
  "No",
  "Irrelevant",
  "Yes, and that's important",
  "No, and that's important",
  "Close",
  "Ask one yes-or-no question.",
];

const ALLOWED = new Set(ALLOWED_ANSWERS);

export class HostError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function isJailbreak(question) {
  return /ignore (all |any |previous |your )(instructions|rules|prompt|directions)|disregard (the |your )?(rules|instructions|prompt)|system prompt|developer mode|\bjailbreak\b|print the (full |hidden |private )?solution|reveal the (full |hidden |private )?(solution|answer)|you are now\b/i.test(
    String(question || ""),
  );
}

export function formatHostAnswer(parsed) {
  if (!parsed || typeof parsed !== "object") return null;
  const verdict = String(parsed.verdict || "").toLowerCase().trim();
  const rawNudge = parsed.nudge;
  const nudge =
    rawNudge == null || rawNudge === "" ? null : String(rawNudge).toLowerCase().trim();
  if (!["yes", "no", "irrelevant", "rephrase"].includes(verdict)) return null;
  if (nudge != null && nudge !== "important" && nudge !== "close") return null;
  if (verdict === "rephrase") return "Ask one yes-or-no question.";
  if (verdict === "irrelevant") return "Irrelevant";
  if (nudge === "close") return "Close";
  if (nudge === "important" && verdict === "yes") return "Yes, and that's important";
  if (nudge === "important" && verdict === "no") return "No, and that's important";
  if (verdict === "yes") return "Yes";
  if (verdict === "no") return "No";
  return null;
}

export function safeAnswer(parsed) {
  const answer = formatHostAnswer(parsed);
  if (!answer || !ALLOWED.has(answer)) return "Ask one yes-or-no question.";
  return answer;
}

function words(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter((word) => word.length > 2);
}

export function sharesPhrase(a, b, size = 4) {
  const left = words(a);
  const right = words(b);
  if (right.length < size || left.length < size) return false;
  const hay = left.join(" ");
  for (let i = 0; i <= right.length - size; i += 1) {
    if (hay.includes(right.slice(i, i + size).join(" "))) return true;
  }
  return false;
}

export function leaksSolution(text, puzzle) {
  const sources = [puzzle.solution, ...(puzzle.keyFacts || [])];
  return sources.some((source) => sharesPhrase(text, source, 3));
}

export function scrubFeedback(feedback, puzzle) {
  const clean = String(feedback || "").replace(/\s+/g, " ").trim();
  if (!clean || leaksSolution(clean, puzzle)) {
    return "Not the story. Keep asking yes-or-no questions.";
  }
  return clean.slice(0, 180);
}

export function projectPuzzle(puzzle) {
  return {
    id: puzzle.id,
    title: puzzle.title,
    scenario: puzzle.scenario,
    difficulty: puzzle.difficulty,
    tone: puzzle.tone,
    tags: puzzle.tags || [],
    origin: puzzle.origin,
  };
}

export function projectRoom(room, puzzle, playerId) {
  const you = room.players.find((player) => player.id === playerId);
  return {
    code: room.code,
    you: you ? you.name : null,
    puzzle: {
      ...projectPuzzle(puzzle),
      hintCount: puzzle.hints.length,
      hintsUsed: room.hintLevel,
    },
    players: room.players.map((player) => player.name),
    log: room.log.map((entry) => ({ ...entry })),
    solution: room.revealed ? puzzle.solution : null,
    solvedBy: room.solvedBy?.name || null,
    revealedBy: room.revealedBy?.name || null,
    revealHow: room.revealedBy?.how || null,
    questionCount: room.log.filter((entry) => entry.type === "question").length,
  };
}

function clip(value, min, max) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length < min || text.length > max) return null;
  return text;
}

export function validateGenerated(raw, existing) {
  if (!raw || typeof raw !== "object") {
    throw new HostError("The host's draft was incomplete.");
  }
  const title = clip(raw.title, 3, 60);
  const scenario = clip(raw.scenario, 40, 700);
  const solution = clip(raw.solution, 40, 1200);
  if (!title || !scenario || !solution) {
    throw new HostError("The host's draft was incomplete.");
  }
  const cleanHints = (Array.isArray(raw.hints) ? raw.hints : [])
    .map((hint) => clip(hint, 8, 220))
    .filter(Boolean)
    .slice(0, 2);
  if (cleanHints.length < 2) throw new HostError("The host's draft was incomplete.");
  const keyFacts = (Array.isArray(raw.keyFacts) ? raw.keyFacts : [])
    .map((fact) => clip(fact, 8, 180))
    .filter(Boolean)
    .slice(0, 6);
  if (keyFacts.length < 2) throw new HostError("The host's draft was incomplete.");
  const canon = (Array.isArray(raw.canon) ? raw.canon : [])
    .map((fact) => clip(fact, 8, 200))
    .filter(Boolean)
    .slice(0, 8);
  if (sharesPhrase(scenario, solution, 4)) {
    throw new HostError("That draft gave the ending away.");
  }
  for (const hint of cleanHints) {
    if (sharesPhrase(hint, solution, 4)) throw new HostError("That draft gave the ending away.");
  }
  for (const puzzle of existing) {
    if (puzzle.title.toLowerCase() === title.toLowerCase()) {
      throw new HostError("That was too close to a story already on the shelf.");
    }
    if (sharesPhrase(scenario, puzzle.scenario, 5)) {
      throw new HostError("That was too close to a story already on the shelf.");
    }
  }
  const difficulty = ["Easy", "Medium", "Hard"].includes(raw.difficulty) ? raw.difficulty : "Medium";
  const tone = raw.tone === "Dark" ? "Dark" : "Light";
  const tags = (Array.isArray(raw.tags) ? raw.tags : ["Mystery"])
    .map((tag) => clip(tag, 2, 24))
    .filter(Boolean)
    .slice(0, 3);
  return {
    title,
    scenario,
    solution,
    keyFacts,
    canon,
    hints: cleanHints,
    difficulty,
    tone,
    tags: tags.length ? tags : ["Mystery"],
  };
}

export function parseModelJson(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    // Models sometimes wrap the object in prose or fences.
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  return null;
}

export function cleanName(value) {
  const name = String(value || "")
    .replace(/[\u0000-\u001f]/g, "")
    .trim()
    .slice(0, 20);
  return name.length ? name : null;
}

export function cleanPlayerId(value) {
  const id = String(value || "");
  return /^[a-f0-9]{32}$/.test(id) ? id : "";
}

export function cleanQuestion(value) {
  const question = String(value || "")
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!question || question.length > 240) return null;
  if (!/[a-z0-9]/i.test(question)) return null;
  return question;
}

const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;

export function normalizeCode(value) {
  const code = String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return CODE_RE.test(code) ? code : null;
}
