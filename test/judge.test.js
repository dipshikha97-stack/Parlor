import assert from "node:assert/strict";
import test from "node:test";
import { answerQuestion, questionMessages } from "../lib/host.js";
import { llmConfig } from "../lib/llm.js";
import { SEEDS } from "../lib/puzzles.js";
import { EVAL_CASES, rulingFor, touchesStory } from "../lib/rulings.js";

function puzzle(id) {
  return SEEDS.find((item) => item.id === id);
}

test("every shelf story has tricky questions, including the beer-at-the-gate miss", () => {
  const counts = new Map();
  for (const item of EVAL_CASES) {
    counts.set(item.id, (counts.get(item.id) || 0) + 1);
    const got = rulingFor(puzzle(item.id), item.question);
    assert.ok(item.accept.includes(got), `${item.id}: ${item.question} => ${got}`);
    assert.equal(item.accept.includes("Irrelevant"), false);
  }
  for (const seed of SEEDS) {
    assert.ok((counts.get(seed.id) || 0) >= 3, seed.id);
  }
  const exact = EVAL_CASES.find((item) => item.question === "Did he know the dead person?");
  assert.equal(exact.id, "beer-at-the-gate");
  assert.deepEqual(exact.accept, ["Yes, and that's important"]);
  assert.equal(rulingFor(puzzle("beer-at-the-gate"), "Did the person in the coat know the victim?"), null);
});

test("the judge prompt treats solution facts as yes or no, at temperature 0", async () => {
  const beer = puzzle("beer-at-the-gate");
  const prompt = questionMessages(beer, "Did he know the dead person?")[0].content;
  assert.match(prompt, /Never answer "irrelevant"/);
  assert.match(prompt, /Chris knew the person who died/);
  assert.match(prompt, /partner/i);
  assert.match(prompt, /not a friend, not a twin, and not a personal enemy/i);

  delete process.env.OPENAI_MODEL;
  process.env.OPENAI_API_KEY = "sk-test";
  assert.equal(llmConfig().model, "gpt-4o-mini");
  process.env.OPENAI_MODEL = "gpt-4o";
  assert.equal(llmConfig().model, "gpt-4o");

  let temperature = null;
  let calls = 0;
  const original = global.fetch;
  global.fetch = async (_url, opts) => {
    calls += 1;
    temperature = JSON.parse(opts.body).temperature;
    return new Response(
      JSON.stringify({ choices: [{ message: { content: JSON.stringify({ verdict: "irrelevant", nudge: null }) } }] }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  };
  try {
    const known = await answerQuestion(beer, "Did he know the dead person?");
    assert.equal(known.answer, "Yes, and that's important");
    const friend = await answerQuestion(beer, "Person wearing the same shirt was his friend?");
    assert.equal(friend.answer, "No, and that's important");
    const enemy = await answerQuestion(beer, "So was it an enemy");
    assert.equal(enemy.answer, "No, and that's important");
    const wall = await answerQuestion(beer, "Was the wallpaper blue?");
    assert.equal(wall.answer, "Irrelevant");
    assert.equal(temperature, 0);
    assert.equal(calls, 4);
  } finally {
    global.fetch = original;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_MODEL;
  }
});

test("an irrelevant answer is audited when it touches a relationship in the solution", async () => {
  const custom = {
    id: "custom-nora",
    scenario: "Nora set an extra plate and ate alone.",
    solution: "Nora knew the empty chair was for her sister, who had died that morning.",
    keyFacts: ["Nora knew her sister had died"],
    canon: ["Nora knew the person who died. The dead person was her sister."],
    hints: ["Someone Nora loved is gone.", "The chair was not for a guest who might still arrive."],
  };
  assert.equal(touchesStory("Did Nora know the dead person?", custom), true);
  assert.equal(touchesStory("Was the wallpaper blue?", custom), false);

  let calls = 0;
  const original = global.fetch;
  process.env.OPENAI_API_KEY = "sk-test";
  global.fetch = async () => {
    calls += 1;
    const content = calls === 1
      ? { verdict: "irrelevant", nudge: null }
      : { verdict: "yes", nudge: "important" };
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(content) } }] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
  try {
    const result = await answerQuestion(custom, "Did Nora know the dead person?");
    assert.equal(result.answer, "Yes, and that's important");
    assert.equal(calls, 2);
  } finally {
    global.fetch = original;
    delete process.env.OPENAI_API_KEY;
  }
});
