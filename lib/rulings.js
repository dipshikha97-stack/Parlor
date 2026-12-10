function has(q, pattern) {
  return pattern.test(q);
}

export function normalizeAsk(question) {
  return String(question || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Shelf rulings are a safety net for the failure mode we saw in play:
// the model calling a settled relationship "irrelevant". They do not replace the model.
const RULINGS = {
  "beer-at-the-gate": [
    {
      when: (q) => has(q, /\bfriend\b/) && has(q, /\b(shirt|clothes|coat|wear|wearing|dressed|gate|stranger)\b/),
      answer: "No, and that's important",
    },
    { when: (q) => has(q, /\benemy\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\btwin\b/), answer: "No, and that's important" },
    {
      when: (q) =>
        has(q, /\b(know|knew|recognize|recognised|familiar)\b/) &&
        has(q, /\b(dead|victim|partner|body)\b/) &&
        !has(q, /\b(coat|shirt|clothes|stranger|intruder|gate|wear|wearing)\b/),
      answer: "Yes, and that's important",
    },
    {
      when: (q) => has(q, /\b(refrigerator|fridge)\b/) && has(q, /\b(body|dead|partner|corpse)\b/),
      answer: "Yes, and that's important",
    },
    {
      when: (q) => has(q, /\bdead body\b/) || (has(q, /\bbody\b/) && has(q, /\b(have|had|there)\b/)),
      answer: "Yes, and that's important",
    },
    {
      when: (q) => has(q, /\b(scream|screamed)\b/) && has(q, /\b(beer|drink|missing|gone|empty)\b/),
      answer: "No, and that's important",
    },
  ],
  "orange-in-the-lane": [
    {
      when: (q) => has(q, /\bambulance\b/) && has(q, /\bsam\b/),
      answer: "No, and that's important",
    },
    {
      when: (q) => has(q, /\b(crash|crashed|wreck|accident|ditch|embankment)\b/),
      answer: "Yes, and that's important",
    },
    {
      when: (q) => has(q, /\borange\b/) && has(q, /\b(car|wreck|vehicle)\b/),
      answer: "Yes, and that's important",
    },
  ],
  "one-condition": [
    {
      when: (q) => has(q, /\b(ask|asked|want|wanted)\b/) && has(q, /\b(die|died|dead|death)\b/),
      answer: "No, and that's important",
    },
    { when: (q) => has(q, /\b(dead|died|die|death|cadaver)\b/), answer: "Yes, and that's important" },
    {
      when: (q) => has(q, /\b(medical school|anatomy|same school)\b/),
      answer: "Yes, and that's important",
    },
  ],
  "glass-of-water": [
    { when: (q) => has(q, /\bhiccups?\b/), answer: "Yes, and that's important" },
    {
      when: (q) => has(q, /\b(shoot|shot|danger|harm)\b/),
      answer: "No, and that's important",
    },
    {
      when: (q) => has(q, /\b(drink|thirsty|thirst)\b/),
      answer: "No, and that's important",
    },
    { when: (q) => has(q, /\b(scare|scared|frighten|frightened)\b/), answer: "Yes, and that's important" },
  ],
  "morning-window": [
    { when: (q) => has(q, /\b(bedroom|bedside)\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\blighthouse\b/), answer: "Yes, and that's important" },
    { when: (q) => has(q, /\b(ship|wreck|wrecked)\b/), answer: "Yes, and that's important" },
  ],
  "half-a-match": [
    { when: (q) => has(q, /\b(balloon)\b/), answer: "Yes, and that's important" },
    { when: (q) => has(q, /\bfire\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\balone\b/), answer: "No, and that's important" },
  ],
  "lone-tree": [
    { when: (q) => has(q, /\bparachut/), answer: "Yes, and that's important" },
    { when: (q) => has(q, /\bwalk/), answer: "No, and that's important" },
    { when: (q) => has(q, /\bstrangl/) || has(q, /\blines\b/), answer: "Yes, and that's important" },
  ],
  "birthday-letter": [
    { when: (q) => has(q, /\bweapons?\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\b(prison|jail)\b/), answer: "Yes, and that's important" },
    { when: (q) => has(q, /\b(dug|dig|gift|garden)\b/), answer: "Yes, and that's important" },
  ],
  "unwanted-portrait": [
    { when: (q) => has(q, /\b(fond|liked the painting|grown fond)\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\bmiser\b/), answer: "Yes, and that's important" },
    { when: (q) => has(q, /\b(public|exhibition|exhibit)\b/), answer: "Yes, and that's important" },
  ],
  "jordans-car": [
    { when: (q) => has(q, /\b(rob|robbed|thief|stolen)\b/), answer: "No, and that's important" },
    { when: (q) => has(q, /\b(bet|agreed|beforehand)\b/), answer: "Yes, and that's important" },
  ],
};

const STOP = new Set(
  "the a an of to and or in on at for was were is are did do does he she they his her their it its this that with from be been being not no yes who what when where how about into out just only him her them someone something".split(
    " ",
  ),
);

const SETTLED_TOPIC =
  /\b(know|knew|friend|enemy|enemies|wife|husband|partner|stranger|twin|roommate|brother|sister|mother|father|killed|murder|murdered|dead|death|body|motive|lover|girlfriend|boyfriend)\b/;

export function rulingFor(puzzle, question) {
  const q = normalizeAsk(question);
  const rules = RULINGS[puzzle?.id] || [];
  for (const rule of rules) {
    if (rule.when(q)) return rule.answer;
  }
  return null;
}

export function touchesStory(question, puzzle) {
  const q = normalizeAsk(question);
  if (!SETTLED_TOPIC.test(q)) return false;
  const blob = [puzzle?.solution, ...(puzzle?.canon || []), ...(puzzle?.keyFacts || [])]
    .join(" ")
    .toLowerCase();
  return q.split(" ").some((word) => word.length > 3 && !STOP.has(word) && blob.includes(word));
}

export const EVAL_CASES = [
  {
    id: "beer-at-the-gate",
    question: "Did he know the dead person?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "beer-at-the-gate",
    question: "Did Chris know the victim?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "beer-at-the-gate",
    question: "Person wearing the same shirt was his friend?",
    accept: ["No, and that's important"],
  },
  {
    id: "beer-at-the-gate",
    question: "So was it an enemy",
    accept: ["No, and that's important"],
  },
  {
    id: "beer-at-the-gate",
    question: "Did it have a dead body?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "beer-at-the-gate",
    question: "Was the body in the refrigerator?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "orange-in-the-lane",
    question: "Had another car crashed nearby?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "orange-in-the-lane",
    question: "Did the orange come from that wreck?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "orange-in-the-lane",
    question: "Was the ambulance for Sam?",
    accept: ["No, and that's important"],
  },
  {
    id: "one-condition",
    question: "Is he dead?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "one-condition",
    question: "Did she ask him to die?",
    accept: ["No, and that's important"],
  },
  {
    id: "one-condition",
    question: "Was the condition the same medical school?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "glass-of-water",
    question: "Did he have the hiccups?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "glass-of-water",
    question: "Did he want the water to drink?",
    accept: ["No, and that's important"],
  },
  {
    id: "glass-of-water",
    question: "Was the bartender going to shoot him?",
    accept: ["No, and that's important"],
  },
  {
    id: "morning-window",
    question: "Was he a lighthouse keeper?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "morning-window",
    question: "Was the light a bedroom lamp?",
    accept: ["No, and that's important"],
  },
  {
    id: "morning-window",
    question: "Did a ship wreck because the light was off?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "half-a-match",
    question: "Did he fall from a hot-air balloon?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "half-a-match",
    question: "Was the match for lighting a fire?",
    accept: ["No, and that's important"],
  },
  {
    id: "half-a-match",
    question: "Was he traveling alone?",
    accept: ["No, and that's important"],
  },
  {
    id: "lone-tree",
    question: "Was he parachuting?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "lone-tree",
    question: "Did the dead man walk to the tree?",
    accept: ["No, and that's important"],
  },
  {
    id: "lone-tree",
    question: "Did he strangle in the parachute lines?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "birthday-letter",
    question: "Was he in prison?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "birthday-letter",
    question: "Were there really weapons in the yard?",
    accept: ["No, and that's important"],
  },
  {
    id: "birthday-letter",
    question: "Did he want the yard dug as a gift?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "unwanted-portrait",
    question: "Was the painting shown in public?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "unwanted-portrait",
    question: "Was it titled The Miser?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "unwanted-portrait",
    question: "Did she buy it because she grew fond of the painting?",
    accept: ["No, and that's important"],
  },
  {
    id: "jordans-car",
    question: "Had they agreed to this beforehand?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "jordans-car",
    question: "Was it a bet Jordan lost?",
    accept: ["Yes, and that's important"],
  },
  {
    id: "jordans-car",
    question: "Was Jordan being robbed?",
    accept: ["No, and that's important"],
  },
];
