// Seed puzzles are retold in new words. Solutions stay on the server.
export const SEEDS = [
  {
    id: "beer-at-the-gate",
    title: "Beer at the Gate",
    origin: "shelf",
    difficulty: "Hard",
    tone: "Dark",
    tags: ["Mystery"],
    who: "Chris is the person who came home. If a player says he or she and does not mention the coat, the beer in someone else's hand, or the gate, they mean Chris.",
    scenario:
      "Someone hurried out of Chris's building in Chris's coat, drinking Chris's beer. The flat upstairs was silent. Chris opened the refrigerator and screamed.",
    solution:
      "Chris lived with a partner and knew that person well. While Chris was out, an intruder broke in, killed the partner, and hid the body in the refrigerator. The intruder then left in Chris's coat, drinking one of Chris's beers. That intruder was not a friend, not a twin, and not a personal enemy. Chris screamed because the partner's body was in the fridge, not because a beer was missing.",
    keyFacts: [
      "The person in the coat was an intruder who had broken in",
      "Chris knew the dead person; the victim was Chris's partner",
      "The partner was killed while Chris was out",
      "The body was hidden in the refrigerator",
      "The stranger was not a friend and not a personal enemy",
    ],
    canon: [
      "Chris knew the person who died. The victim was Chris's partner.",
      "The person in Chris's coat was an intruder, not a friend, not a twin, and not a personal enemy.",
      "There was a dead body, and it was hidden in the refrigerator.",
      "Chris screamed at the body, not at a missing drink.",
    ],
    hints: [
      "The person in the coat does not live with Chris.",
      "Chris screamed at what was waiting in the refrigerator, not at a missing drink.",
    ],
  },
  {
    id: "orange-in-the-lane",
    title: "One Orange",
    origin: "shelf",
    difficulty: "Medium",
    tone: "Light",
    tags: ["Mystery"],
    who: "Sam is the driver who stopped for the orange. The people who need help are in a car Sam cannot see at first.",
    scenario:
      "On an empty road at night, Sam stopped for a single orange sitting in the lane, got out, and called an ambulance. Sam was not hurt. The orange was ordinary. Nobody else was in sight.",
    solution:
      "Minutes earlier another car had run off the road over a rise, into a ditch Sam could not see from the driver's seat. An orange had rolled out of that wreck and back into the lane. It was the only sign. Sam looked over the rise, found the injured people in the car, and called the ambulance for them.",
    keyFacts: [
      "Another car had crashed out of sight",
      "The orange rolled from that wreck into the lane",
      "Sam was unhurt",
      "The ambulance was for the people in the crashed car",
    ],
    canon: [
      "A car had crashed nearby, hidden past a rise.",
      "The orange came from that wreck.",
      "Sam did not need the ambulance. The people in the crashed car did.",
    ],
    hints: [
      "The orange is a sign of something Sam cannot see from the car.",
      "Someone else on that road needs the ambulance.",
    ],
  },
  {
    id: "one-condition",
    title: "One Condition",
    origin: "shelf",
    difficulty: "Medium",
    tone: "Dark",
    tags: ["Tragic"],
    who: "She set one condition. He is the person who met it. Questions about whether he is dead refer to him, not to her.",
    scenario:
      "She told him she would be his girlfriend if he met one condition. He met it. She lost her mind.",
    solution:
      "The condition was that they attend the same medical school. He was not admitted. He believed the only way to be there with her was to die and leave his body to that school. She had not asked him to die, and she did not know. In the anatomy lab the sheet was pulled back, she recognized him, and her mind broke.",
    keyFacts: [
      "The condition was attending the same medical school",
      "He was not admitted alive",
      "He died by his own choice and his body was sent to that school",
      "She recognized him as the cadaver in an anatomy class",
      "She had not asked him to die",
    ],
    canon: [
      "He is dead. That is how he met the condition.",
      "She did not ask him to die.",
      "The condition was the same medical school.",
      "She saw his body in an anatomy class.",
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
    who: "He is the man who asked for water. The bartender is the person with the gun.",
    scenario:
      "A man walks into a bar and asks for a glass of water. The bartender pulls a gun and aims it at him. The man says \"Thank you,\" and walks out unharmed. Why?",
    solution:
      "The man had the hiccups. He wanted them gone, not a drink. The bartender saw what was wrong and scared him with the gun. The hiccups stopped, so he said thank you and left. The gun was a scare, not a threat, and he was never in danger.",
    keyFacts: [
      "He had the hiccups",
      "He did not want the water for drinking",
      "The gun was a scare, not a threat",
      "The scare cured the hiccups",
      "He left unharmed",
    ],
    canon: [
      "He had the hiccups.",
      "He did not want a drink.",
      "The bartender was not going to shoot him. The gun was only a scare.",
      "The scare stopped the hiccups.",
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
    who: "He is the man who switched off a light and later died. He is a lighthouse keeper.",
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
    canon: [
      "He was a lighthouse keeper.",
      "The light was the lighthouse lamp, not a bedroom lamp.",
      "A ship wrecked because that lamp was off.",
      "He took his own life when he saw the wreck.",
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
    who: "He is the dead man found in the desert. Other people were in the air with him.",
    scenario:
      "A man is found dead in open desert, killed by a fall. Half a matchstick is in his hand. Luggage is scattered nearby. There is no cliff, no building, and no vehicle.",
    solution:
      "He was in a hot-air balloon that was losing height over the desert. The passengers threw the luggage out. It was not enough. They drew lots with matchsticks, and the broken half meant he would be thrown overboard to lighten the basket. He drew it and fell. He was not alone, and the match was not for a fire.",
    keyFacts: [
      "He fell from a hot-air balloon",
      "The balloon was too heavy and losing height",
      "Luggage was thrown out first",
      "The broken match was a lot they drew",
      "He was pushed out so the others could stay aloft",
    ],
    canon: [
      "He fell from a hot-air balloon.",
      "He was not traveling alone.",
      "The match was a lot they drew, not a way to start a fire.",
      "The others pushed him out so the balloon could stay up.",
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
    who: "Riley is alive and only found the body. He, the man, and the dead person mean the man in the tree, unless the question names Riley.",
    scenario:
      "Riley is walking a dog across an unbroken field of snow and finds a man hanging from the only tree. The man died of strangulation the night before. The only tracks anywhere nearby are Riley's and the dog's.",
    solution:
      "The dead man was a parachutist. His parachute caught in the tree during the jump. He never reached the snow, so he left no tracks, and he strangled in the lines. It looks like a hanging. It was a fall that stopped in the branches. He did not walk to the tree.",
    keyFacts: [
      "He was parachuting",
      "The parachute snagged the tree",
      "He never touched the ground, so there are no tracks",
      "He strangled in the lines",
      "Nobody else was in the field",
    ],
    canon: [
      "The dead man was parachuting.",
      "He did not walk to the tree and left no tracks.",
      "He strangled in the parachute lines after the canopy caught the tree.",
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
    who: "He is the husband who wrote the letter. He is in prison. She is his wife, at home.",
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
    canon: [
      "He is in prison, and other people read his mail.",
      "The weapons are not real.",
      "He wanted the yard dug up as a gift he could not do himself.",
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
    who: "He is the artist. She is the woman in the portrait.",
    scenario:
      "An artist paints a vain, unkind woman. Friends warn that she will hate the picture and refuse to pay. They are right: she pays nothing. Two days later she is back, begging to buy it. Why?",
    solution:
      "He entered the portrait in a public exhibition under the title The Miser. Visitors started guessing which real woman it mocked. She bought it to get it off the wall, not because she had grown fond of it. The painting itself did not change.",
    keyFacts: [
      "He exhibited the painting in public",
      "The title was The Miser",
      "People began to recognize her",
      "She bought it to stop the gossip",
      "The painting itself did not change",
    ],
    canon: [
      "The painting was shown in public.",
      "Its title was The Miser.",
      "She did not grow fond of the painting. She bought it to stop people talking.",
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
    who: "Jordan owns the car and watches it being destroyed. The other person is the one with the hammer, who won a bet.",
    scenario:
      "A man methodically smashes Jordan's expensive car. Jordan watches every blow and does not try to stop him. Why?",
    solution:
      "They had made a bet beforehand. The loser would hand over the car for the winner to destroy. Jordan lost. The damage was the agreed penalty, not a robbery and not an attack Jordan was supposed to prevent.",
    keyFacts: [
      "They agreed beforehand",
      "It was a bet",
      "The loser surrendered a car to be destroyed",
      "Jordan lost the bet",
      "Jordan was not being robbed",
    ],
    canon: [
      "They agreed to this beforehand. It was a bet.",
      "Jordan lost the bet.",
      "Jordan was not being robbed.",
    ],
    hints: [
      "Jordan had agreed to this before the first blow.",
      "A bet settled who would watch a car be destroyed. Jordan lost.",
    ],
  },
];
