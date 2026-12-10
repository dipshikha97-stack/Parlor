import { answerQuestion } from "../lib/host.js";
import { llmConfig } from "../lib/llm.js";
import { SEEDS } from "../lib/puzzles.js";
import { EVAL_CASES, rulingFor } from "../lib/rulings.js";

function puzzle(id) {
  return SEEDS.find((item) => item.id === id);
}

let ruled = 0;
for (const item of EVAL_CASES) {
  const got = rulingFor(puzzle(item.id), item.question);
  const ok = item.accept.includes(got);
  if (ok) ruled += 1;
  console.log(`${ok ? "ok" : "FAIL"}\truling\t${item.id}\t${JSON.stringify(item.question)}\t=> ${got}`);
}
console.log(`rulings ${ruled}/${EVAL_CASES.length}`);
if (ruled !== EVAL_CASES.length) process.exit(1);

const cfg = llmConfig();
if (!cfg.enabled) {
  console.log("live model skipped: OPENAI_API_KEY is not set");
  process.exit(0);
}

let live = 0;
for (const item of EVAL_CASES) {
  const result = await answerQuestion(puzzle(item.id), item.question, { rulings: false, audit: true });
  const ok = item.accept.includes(result.answer);
  if (ok) live += 1;
  console.log(`${ok ? "ok" : "FAIL"}\tlive\t${item.id}\t${JSON.stringify(item.question)}\t=> ${result.answer}`);
}
console.log(`live ${live}/${EVAL_CASES.length} model ${cfg.model}`);
if (live / EVAL_CASES.length < 0.8) process.exit(1);
