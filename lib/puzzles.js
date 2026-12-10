// Seed puzzles are retold in new words. Solutions stay on the server.
export const SEEDS = [
  {
    id: "beer-at-the-gate",
    title: "Beer at the Gate",
    origin: "shelf",
    difficulty: "Hard",
    tone: "Dark",
    tags: ["Mystery"],
    scenario:
      "Chris finished work and was almost home when someone hurried out of the apartment block in clothes that matched Chris's exactly, drinking a bottle of beer. Chris went upstairs, opened the refrigerator for a beer, and screamed.",
    solution:
      "While Chris was at work, an intruder broke into the apartment, killed Chris's partner, and hid the body in the refrigerator. The person at the gate was that intruder leaving, wearing clothes taken from the apartment and drinking one of Chris's beers. Chris opened the fridge expecting a drink and found the body.",
    keyFacts: [
      "The person at the gate was an intruder, not a roommate or twin",
      "The intruder wore clothes from the apartment and drank Chris's beer",
      "Chris's partner was killed while Chris was at work",
      "The body was hidden in the refrigerator",
      "Chris screamed because of what was inside the fridge",
    ],
    hints: [
      "The person at the gate does not live with Chris.",
      "Chris screamed at what was waiting in the refrigerator, not at a missing drink.",
    ],
  },
  {
    id: "mara-voss",
    title: "Mara Voss",
    origin: "shelf",
    difficulty: "Hard",
    tone: "Light",
    tags: ["Wordplay"],
    scenario:
      "When Elena was small, a monk told her, \"You will be killed by someone calling you Mara Voss.\" She spent her life making sure she never met that name. She married, raised a child, and never knew a Mara Voss. She died anyway, at her child's school, on parent-teacher night. The warning had come true — and not in the way she had spent her life fearing.",
    solution:
      "Elena's surname is Voss. Her child was failing a class and forged Elena's signature on a test. The handwriting was so messy that the teacher read the signature as \"Mara Voss.\" At the end of the evening the teacher called into the stairwell, \"Mara Voss?\" Elena heard the forbidden name, panicked, missed a step, and fell. Nobody named Mara Voss attacked her. The monk's \"calling\" was the act of speaking the name. There is no such person.",
    keyFacts: [
      "Mara Voss is not a real person",
      "The name is Elena Voss misread from a forged signature",
      "A teacher spoke the misread name aloud",
      "Elena panicked and died in a fall",
      "The warning's verb is about the name being spoken, not a murderer who bore it",
    ],
    hints: [
      "There is no person in this story named Mara Voss.",
      "A signature was read wrong, and Elena heard those words spoken in a stairwell.",
    ],
  },
  {
    id: "one-condition",
    title: "One Condition",
    origin: "shelf",
    difficulty: "Medium",
    tone: "Dark",
    tags: ["Tragic"],
    scenario:
      "She told him she would be his girlfriend if he met one condition. He met it. She lost her mind.",
    solution:
      "The condition was that they attend the same medical school. He was not admitted. He believed the only way to be there with her was to die and leave his body to that school. She did not know, and she had not asked him to die. In anatomy class the sheet was pulled back, she recognized him, and her mind broke.",
    keyFacts: [
      "The condition was attending the same medical school",
      "He was not admitted",
      "He died by his own choice and donated his body to that school",
      "She recognized him in an anatomy class",
      "She had not asked him to die",
    ],
    hints: [
      "He is dead, and that is not what she asked for.",
      "The condition was a school they would attend together. He arrived in a way no one should.",
    ],
  },
  {
    id: "glass-of-water",
    title: "A Glass of Water",
    origin: "classic",
    difficulty: "Easy",
    tone: "Light",
    tags: ["Classic"],
    scenario:
      "A man walks into a bar and asks for a glass of water. The bartender pulls a gun and aims it at him. The man says \"Thank you,\" and walks out unharmed. Why?",
    solution:
      "The man had the hiccups. He wanted them gone, not a drink. The bartender saw what was wrong and scared him with the gun. The hiccups stopped, so he said thank you and left.",
    keyFacts: [
      "He had the hiccups",
      "He did not want the water for drinking",
      "The gun was a scare, not a threat",
      "The scare cured the hiccups",
      "He left unharmed",
    ],
    hints: [
      "He did not want the water, and he was never in danger.",
      "Something small and physical was bothering him. The gun frightened it away.",
    ],
  },
  {
    id: "morning-window",
    title: "Morning at the Window",
    origin: "classic",
    difficulty: "Medium",
    tone: "Dark",
    tags: ["Classic"],
    scenario:
      "A man woke in the night, drank a glass of water, switched off the light, and went back to sleep. At dawn he looked out the window and took his own life.",
    solution:
      "He kept a lighthouse. The switch he flipped was the lamp that warned ships, not a bedside light. In the dark a ship wrecked. By morning he could see the wreck from the window, and he took his own life.",
    keyFacts: [
      "He was a lighthouse keeper",
      "The light he switched off was the lighthouse lamp",
      "Ships needed that light",
      "A ship wrecked because the lamp was off",
      "He saw the wreck at dawn and died by his own choice",
    ],
    hints: [
      "The light he switched off was not a bedroom lamp.",
      "His work keeps other people off the rocks. In the morning he saw what the darkness did.",
    ],
  },
  {
    id: "half-a-match",
    title: "Half a Match",
    origin: "classic",
    difficulty: "Medium",
    tone: "Dark",
    tags: ["Classic"],
    scenario:
      "A man is found dead in open desert, killed by a fall. Half a matchstick is in his hand. Luggage is scattered nearby. There is no cliff, no building, and no vehicle.",
    solution:
      "He was in a hot-air balloon that was losing height over the desert. The passengers threw the luggage out. It was not enough. They drew lots with matchsticks, and the broken half meant he would be thrown overboard to lighten the basket. He drew it and fell.",
    keyFacts: [
      "He fell from a hot-air balloon",
      "The balloon was too heavy and losing height",
      "Luggage was thrown out first",
      "The broken match was a lot they drew",
      "He was pushed out so the others could stay aloft",
    ],
    hints: [
      "He did not walk into the desert, and the match was not for a fire.",
      "He was traveling through the air with other people. The broken match was a lot they drew.",
    ],
  },
  {
    id: "lone-tree",
    title: "The Lone Tree",
    origin: "classic",
    difficulty: "Medium",
    tone: "Light",
    tags: ["Classic"],
    scenario:
      "Riley is walking a dog across an unbroken field of snow and finds a man hanging from the only tree. The man died of strangulation the night before. The only tracks anywhere nearby are Riley's and the dog's.",
    solution:
      "The dead man was a parachutist. His parachute caught in the tree during the jump. He never reached the snow, so he left no tracks, and he strangled in the lines. It looks like a hanging. It was a fall that stopped in the branches.",
    keyFacts: [
      "He was parachuting",
      "The parachute snagged the tree",
      "He never touched the ground, so there are no tracks",
      "He strangled in the lines",
      "Nobody else was in the field",
    ],
    hints: [
      "The dead man never walked to the tree.",
      "He fell from the sky, and the tree caught what was supposed to slow him down.",
    ],
  },
  {
    id: "birthday-letter",
    title: "The Birthday Letter",
    origin: "classic",
    difficulty: "Easy",
    tone: "Light",
    tags: ["Classic"],
    scenario:
      "A husband writes to his wife that weapons are buried in the backyard. It is a lie. He sends the letter anyway. Why?",
    solution:
      "He is in prison, and the staff read every letter. His wife's birthday is soon and the vegetable garden needs digging, which he cannot do. He knew a search of the yard would turn the soil for her. There were never any weapons.",
    keyFacts: [
      "He is in prison",
      "His mail is read by the authorities",
      "He wanted the yard dug as a gift",
      "He knew police would dig it up looking for weapons",
      "The weapons do not exist",
    ],
    hints: [
      "He wanted the yard dug up. The weapons were never the point.",
      "Someone else reads his mail, and he is not allowed to go home and dig it himself.",
    ],
  },
  {
    id: "unwanted-portrait",
    title: "The Unwanted Portrait",
    origin: "classic",
    difficulty: "Medium",
    tone: "Light",
    tags: ["Classic"],
    scenario:
      "An artist paints a vain, unkind woman. Friends warn that she will hate the picture and refuse to pay. They are right: she pays nothing. Two days later she is back, begging to buy it. Why?",
    solution:
      "He entered the portrait in a public exhibition under the title The Miser. Visitors started guessing which real woman it mocked. She bought it to get it off the wall, not because she had grown fond of it.",
    keyFacts: [
      "He exhibited the painting in public",
      "The title was The Miser",
      "People began to recognize her",
      "She bought it to stop the gossip",
      "The painting itself did not change",
    ],
    hints: [
      "The painting did not become better. It became public.",
      "He gave it a title that made viewers guess who the sitter was.",
    ],
  },
  {
    id: "jordans-car",
    title: "Jordan's Car",
    origin: "classic",
    difficulty: "Easy",
    tone: "Light",
    tags: ["Classic"],
    scenario:
      "A man methodically smashes Jordan's expensive car. Jordan watches every blow and does not try to stop him. Why?",
    solution:
      "They had made a bet. The loser would hand over the car for the winner to destroy. Jordan lost. The damage was the agreed penalty, not an attack Jordan was supposed to prevent.",
    keyFacts: [
      "They agreed beforehand",
      "It was a bet",
      "The loser surrendered a car to be destroyed",
      "Jordan lost the bet",
      "Jordan was not being robbed",
    ],
    hints: [
      "Jordan had agreed to this before the first blow.",
      "A bet settled who would watch a car be destroyed. Jordan lost.",
    ],
  },
];
