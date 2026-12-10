const TABS = ["all", "yes", "no", "irr"];

export function answerTab(answer) {
  if (typeof answer !== "string") return "other";
  if (answer.startsWith("Yes")) return "yes";
  if (answer.startsWith("No")) return "no";
  if (answer === "Irrelevant") return "irr";
  return "other";
}

export function entriesForTab(log, tab) {
  const entries = Array.isArray(log) ? log : [];
  if (!TABS.includes(tab) || tab === "all") return entries;
  return entries.filter((entry) => entry?.type === "question" && answerTab(entry.answer) === tab);
}

export function tabCount(log, tab) {
  const entries = Array.isArray(log) ? log : [];
  return entries.filter((entry) => {
    if (entry?.type !== "question") return false;
    if (tab === "all") return true;
    return answerTab(entry.answer) === tab;
  }).length;
}
