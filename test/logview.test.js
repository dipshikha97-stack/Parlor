import assert from "node:assert/strict";
import test from "node:test";
import { answerTab, entriesForTab } from "../lib/logview.js";

const log = [
  { type: "question", answer: "Yes", text: "plain yes" },
  { type: "question", answer: "Yes, and that's important", text: "important yes" },
  { type: "question", answer: "No, and that's important", text: "important no" },
  { type: "question", answer: "No", text: "plain no" },
  { type: "question", answer: "Irrelevant", text: "drop it" },
  { type: "question", answer: "Close", text: "nearby" },
  { type: "hint", text: "a nudge" },
];

test("yes and no tabs keep the important answers, and all is the full log", () => {
  assert.equal(answerTab("Yes, and that's important"), "yes");
  assert.equal(answerTab("No, and that's important"), "no");
  assert.equal(answerTab("Irrelevant"), "irr");
  assert.equal(answerTab("Close"), "other");
  assert.deepEqual(entriesForTab(log, "yes").map((entry) => entry.text), ["plain yes", "important yes"]);
  assert.deepEqual(entriesForTab(log, "no").map((entry) => entry.text), ["important no", "plain no"]);
  assert.deepEqual(entriesForTab(log, "irr").map((entry) => entry.text), ["drop it"]);
  assert.equal(entriesForTab(log, "all").length, log.length);
  assert.equal(entriesForTab(log, "yes").some((entry) => entry.type === "hint"), false);
});
