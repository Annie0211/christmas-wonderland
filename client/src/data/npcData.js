/**
 * Living NPC Characters for Christmas Wonderland
 * Includes 5 distinct low-poly characters with patrol waypoints,
 * behaviors, and helpful Christmas dialogue.
 */

export const NPCS = [
  {
    id: 'npc_elf_jingle',
    name: 'Jingle',
    role: "Santa's Elf",
    type: 'elf',
    triggerRadius: 3.2,
    speed: 1.75,
    behavior: 'patrol',
    waypoints: [
      [-5.5, 9.2],
      [-9.5, 2.5],
      [-12.0, -3.5],
      [-8.5, 4.5],
    ],
    dialogue: [
      "Welcome to Christmas Wonderland! Have you found the Magic Star yet?",
      "Rumors say a glowing Magic Star hovers beside the Frozen Wishing Pond in the Enchanted Forest to the east.",
      "And if you visit the Giant Christmas Tree in the plaza, complete the Christmas Tree Puzzle to unlock writing and hanging your own Christmas letter!",
    ],
  },
  {
    id: 'npc_child_pip',
    name: 'Pip',
    role: 'Christmas Child',
    type: 'child',
    triggerRadius: 3.2,
    speed: 1.5,
    behavior: 'patrol',
    waypoints: [
      [-10.5, 11.5],
      [-6.0, 12.8],
      [-4.2, 16.5],
      [-9.8, 14.2],
    ],
    dialogue: [
      "I hope everyone has a wonderful Christmas!",
      "Look at the giant tree's lights twinkling! And if you get tired from walking, you can sit on any snowy bench and press E.",
      "My favorite part of the village is watching the snow fall from the Starlight Gazebo.",
    ],
  },
  {
    id: 'npc_snowman_barnaby',
    name: 'Barnaby',
    role: 'Snowman Character',
    type: 'snowman',
    triggerRadius: 3.2,
    speed: 0.9,
    behavior: 'celebrate',
    waypoints: [
      [5.5, 11.8],
      [7.8, 9.8],
    ],
    dialogue: [
      "Ho-ho-brrr! Isn't this the coziest winter night you've ever seen?",
      "I love waving to travelers arriving through the Evergreen Arch! Don't forget to check behind the Bellmaker's Cottage for a Crystal Bell.",
    ],
  },
  {
    id: 'npc_villager_clara',
    name: 'Clara',
    role: 'Christmas Villager',
    type: 'villager',
    triggerRadius: 3.2,
    speed: 1.65,
    behavior: 'patrol',
    waypoints: [
      [3.8, -11.5],
      [5.2, -18.5],
      [8.2, -23.5],
      [4.5, -17.0],
    ],
    dialogue: [
      "The secret door hides a truly magical place...",
      "You'll need the Golden Key to unlock the Ancient Starlight Door in the northern pines. Try searching behind Santa's Workshop!",
      "Once the doors swing open, you can walk right through the glowing passage into the Starlight Sanctum.",
    ],
  },
  {
    id: 'npc_helper_oliver',
    name: 'Oliver',
    role: 'Christmas Helper',
    type: 'helper',
    triggerRadius: 3.2,
    speed: 1.6,
    behavior: 'patrol',
    waypoints: [
      [10.2, 5.5],
      [14.2, 8.8],
      [13.5, 2.5],
      [9.5, -2.5],
    ],
    dialogue: [
      "Greetings, traveler! I'm checking the village lanterns and gift boxes before midnight.",
      "If you're looking for the Enchanted Forest, follow the glowing eastern trail past the cobblestone plaza.",
    ],
  },
];

// Shared mutable map of live NPC world positions for zero-re-render proximity checks
export const npcLivePositions = {};
NPCS.forEach((npc) => {
  npcLivePositions[npc.id] = {
    x: npc.waypoints[0][0],
    z: npc.waypoints[0][1],
  };
});
