/**
 * World Data — Single source of truth for Christmas Wonderland
 * Defines interactive locations, collectibles, the hidden Starlight Door,
 * building footprints/colliders, and exploration tasks.
 */

export const WORLD_BOUNDS = {
  radius: 44,
  spawnPosition: [0, 0, 15.5],
  spawnYaw: 0, // Facing -Z (toward the Giant Christmas Tree)
};

export const LOCATIONS = [
  {
    id: 'christmas_plaza',
    name: 'Christmas Plaza',
    subtitle: 'Heart of the Starlight Village',
    position: [0, 0, 7.8],
    triggerRadius: 4.5,
    color: '#D8BD83',
    badge: 'Central Landmark',
    shortDesc: 'The glowing gathering square beneath the Great Evergreen.',
    story:
      'At the center of Christmas Wonderland stands the Starlight Evergreen, woven with a thousand golden lanterns that never fade through the winter solstice. Villagers gather around its warm cobblestone ring each eve to hang wishes upon the lower boughs and listen to the distant sleigh bells echoing across the snowy valley.',
    highlights: [
      'The Great Starlight Evergreen towering 16 meters above the snow',
      'Hand-forged golden solstice lanterns lining the plaza rim',
      'Whispering wish ribbons tied beneath the gift-laden branches',
    ],
    hint: 'Follow the western lantern path to smell pine shavings and warm spiced cider at Santa’s Workshop.',
  },
  {
    id: 'santas_workshop',
    name: "Santa's Workshop",
    subtitle: 'Atelier of Clockwork & Wonder',
    position: [-14.2, 0, -4.8],
    triggerRadius: 4.5,
    color: '#8B3B51',
    badge: 'Artisan Hall',
    shortDesc: 'Where wooden nutcrackers, glowing globes, and midnight sleighs are crafted.',
    story:
      'Behind frosted mullioned windows and candy-striped eaves, master toymakers fashion clockwork trains, velvet-lined music boxes, and starlight compasses. Smoke scented with cedar and cinnamon curls steadily from the stone chimney while the crimson sleigh waits polished in the snowdrift outside.',
    highlights: [
      'A crimson touring sleigh resting beside the timber porch',
      'Warm amber windows glowing with late-night craftsmanship',
      'Rumors of a misplaced Golden Key tucked in the snowy alcove behind the workshop',
    ],
    hint: 'Check quietly around the snowy alcove behind Santa’s Workshop — something golden glints near the pines.',
  },
  {
    id: 'enchanted_forest',
    name: 'Enchanted Forest',
    subtitle: 'Grove of Whispering Frost & Fireflies',
    position: [20.5, 0, -11.5],
    triggerRadius: 5.2,
    color: '#536C61',
    badge: 'Mystic Grove',
    shortDesc: 'A dreamy pine sanctuary illuminated by crystal mushrooms and winter wisps.',
    story:
      'Beyond the eastern lantern trail, ancient snow-laden pines open into a hushed glade where frost blooms into luminous crystals. Golden winter fireflies drift over the frozen Wishing Pond, guarding secrets older than the village itself.',
    highlights: [
      'Bioluminescent crystal mushrooms glowing along the snowy roots',
      'The Frozen Wishing Pond reflecting the purple aurora overhead',
      'A shimmering Magic Star rumored to hover near the pond’s eastern bank',
    ],
    hint: 'Wander deeper past the glowing mushrooms toward the Frozen Wishing Pond to uncover a celestial relic.',
  },
];

export const COLLECTIBLES = [
  {
    id: 'golden_key',
    name: 'Golden Key',
    subtitle: 'Key of the Starlight Vault',
    position: [-24.5, 1.25, -14.8],
    collectRadius: 2.6,
    color: '#F4DCA4',
    locationHint: "Hidden in the snowy pine alcove behind Santa's Workshop",
    description:
      'An ornate filigree key forged from solstice gold. Its bow bears a tiny eight-pointed star—it unlocks the ancient Hidden Starlight Door in the northern grove.',
  },
  {
    id: 'magic_star',
    name: 'Magic Star',
    subtitle: 'Fragment of the Winter Aurora',
    position: [26.8, 1.35, -18.5],
    collectRadius: 2.6,
    color: '#FFE69C',
    locationHint: 'Hovering beside the Frozen Wishing Pond in the Enchanted Forest',
    description:
      'A crystallized shard of falling starlight that hums with a soft celesta note whenever snow settles on its golden points.',
  },
  {
    id: 'crystal_bell',
    name: 'Crystal Bell',
    subtitle: 'Chime of the Bellmaker',
    position: [22.6, 1.25, 16.4],
    collectRadius: 2.6,
    color: '#A8D8FF',
    locationHint: "Tucked near the glowing lantern garden behind the Bellmaker's Cottage",
    description:
      'Hand-blown from glacier quartz by the village bellmaker. Legend says only those who still believe in winter magic can hear its crystal ring.',
  },
];

export const HIDDEN_DOOR = {
  id: 'starlight_door',
  name: 'Ancient Starlight Door',
  subtitle: 'Threshold of the Winter Sanctum',
  position: [9.5, 0, -28.8],
  triggerRadius: 4.2,
  requiredItemId: 'golden_key',
  story:
    'With a resonant chime, the Golden Key turns inside the frost-carved lock. The ancient double doors swing open, pouring golden-violet aurora light across the snow and revealing the Starlight Sanctum—where the constellations of every winter night are kept safe until spring.',
  rewardTitle: 'Keeper of the Starlight Sanctum',
};

export const EXPLORATION_TASKS = [
  {
    id: 'task_plaza',
    title: 'Visit Christmas Plaza',
    description: 'Inspect the Great Starlight Evergreen at the heart of the village.',
    check: (state) => state.discoveredLocations.includes('christmas_plaza'),
  },
  {
    id: 'task_workshop',
    title: "Explore Santa's Workshop",
    description: 'Follow the western lantern road to the bustling wooden workshop.',
    check: (state) => state.discoveredLocations.includes('santas_workshop'),
  },
  {
    id: 'task_forest',
    title: 'Enter the Enchanted Forest',
    description: 'Venture along the eastern pine trail into the glowing crystal grove.',
    check: (state) => state.discoveredLocations.includes('enchanted_forest'),
  },
  {
    id: 'task_collectibles',
    title: 'Gather the Three Relics',
    description: 'Discover the Golden Key, Magic Star, and Crystal Bell hidden in the village.',
    check: (state) => state.collectedItems.length >= COLLECTIBLES.length,
  },
  {
    id: 'task_secret_door',
    title: 'Unlock the Ancient Starlight Door',
    description: 'Use the Golden Key on the hidden stone doorway north of the plaza.',
    check: (state) => state.secretDoorUnlocked,
  },
  {
    id: 'task_wish_tree',
    title: 'Complete the Christmas Tree Puzzle',
    description: 'Assemble the Christmas Tree Puzzle to unlock writing and hanging Christmas letters on the Giant Tree.',
    check: (state) => state.miniGameCompleted || state.wishTreeUnlocked,
  },
  {
    id: 'task_secret_area',
    title: 'Enter the Secret Christmas Valley',
    description: 'Walk through the unlocked Starlight Door into the aurora-lit sanctuary.',
    check: (state) => state.secretAreaDiscovered,
  },
];

/**
 * Static Colliders for smooth player collision sliding.
 * Supports type: 'circle' ({ x, z, r }) and type: 'box' ({ x, z, hx, hz }).
 */
export const WORLD_COLLIDERS = [
  // Giant Christmas Tree base
  { id: 'giant_tree', type: 'circle', x: 0, z: 0, r: 4.1 },

  // Santa's Workshop (-19, -10)
  { id: 'santas_workshop_bldg', type: 'box', x: -19, z: -10, hx: 4.9, hz: 4.1 },
  // Santa's Sleigh parked beside workshop
  { id: 'santas_sleigh', type: 'box', x: -12.6, z: -10.8, hx: 1.8, hz: 1.2 },

  // Cocoa Bakery Cottage (-18, 12)
  { id: 'bakery_cottage', type: 'box', x: -18, z: 12, hx: 3.7, hz: 3.3 },

  // Bellmaker's Cottage (18, 12)
  { id: 'bellmaker_cottage', type: 'box', x: 18, z: 12, hx: 3.7, hz: 3.3 },

  // Toymaker's Inn (0, -24)
  { id: 'toymaker_inn', type: 'box', x: 0, z: -24, hx: 4.5, hz: 3.6 },

  // Starlight Gazebo (-7.5, 22.5)
  { id: 'starlight_gazebo', type: 'circle', x: -7.5, z: 22.5, r: 2.8 },

  // Hidden Door Archway stone pillars (9.5, -28.8) — left & right pillars + back wall
  { id: 'door_pillar_l', type: 'circle', x: 7.3, z: -28.8, r: 1.0 },
  { id: 'door_pillar_r', type: 'circle', x: 11.7, z: -28.8, r: 1.0 },
  { id: 'door_back_wall', type: 'box', x: 9.5, z: -31.2, hx: 3.2, hz: 1.0 },
];

/**
 * Interactive Snow-Covered Benches (used for rendering + player sitting).
 * Facing direction is +Z in bench local space, so rotY rotates the bench's front.
 */
export const BENCHES = [
  { id: 'bench_plaza_sw', name: 'Plaza Southwest Bench', pos: [-7.2, 0, 5.2], rot: -Math.PI * 0.32 },
  { id: 'bench_plaza_se', name: 'Plaza Southeast Bench', pos: [7.2, 0, 5.2], rot: Math.PI * 0.32 },
  { id: 'bench_plaza_nw', name: 'Plaza Northwest Bench', pos: [-7.2, 0, -5.2], rot: -Math.PI * 0.68 },
  { id: 'bench_plaza_ne', name: 'Plaza Northeast Bench', pos: [7.2, 0, -5.2], rot: Math.PI * 0.68 },
  { id: 'bench_gazebo', name: 'Starlight Gazebo Bench', pos: [-4.2, 0, 21.8], rot: -Math.PI * 0.2 },
  { id: 'bench_pond', name: 'Wishing Pond Bench', pos: [20.4, 0, -16.8], rot: Math.PI * 0.42 },
];

/**
 * 24 well-spaced 3D hanging positions on the Giant Christmas Tree (0,0,0)
 * arranged across 4 bough tiers so hanging letters never overlap excessively.
 */
export const TREE_HANG_SLOTS = (() => {
  const tiers = [
    { y: 2.35, r: 3.92, count: 8, offset: 0.2 },
    { y: 3.85, r: 3.28, count: 7, offset: 0.55 },
    { y: 5.35, r: 2.62, count: 5, offset: 0.15 },
    { y: 6.85, r: 1.96, count: 4, offset: 0.48 },
  ];
  const slots = [];
  tiers.forEach((tier, tIdx) => {
    for (let i = 0; i < tier.count; i++) {
      const angle = (i / tier.count) * Math.PI * 2 + tier.offset;
      slots.push({
        id: `tree_slot_${tIdx}_${i}`,
        tier: tIdx + 1,
        position: [
          Number((Math.cos(angle) * tier.r).toFixed(3)),
          tier.y,
          Number((Math.sin(angle) * tier.r).toFixed(3)),
        ],
      });
    }
  });
  return slots;
})();
