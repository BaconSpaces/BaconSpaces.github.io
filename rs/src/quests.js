// Side quests, roadside loot and XP
export const QUESTS = [
  { name: 'Scrap Happy', text: 'Smash loot crates', goal: 6, count: (g) => g.crates.filter((c) => c.hit).length, xp: 300 },
  { name: 'Keepsake Fiend', text: 'Collect memories', goal: 8, count: (g) => g.got.length, xp: 400 },
  { name: 'No Kid Left Behind', text: 'Stop for hitchhikers', goal: 3, count: (g) => g.met.length, xp: 500 },
  { name: 'Paint Swapper', text: 'Barely miss oncoming cars', goal: 4, count: (g) => g.close, xp: 350 },
];
export const LOOT = [
  ['Common', '#d8d8d8', 'Bent Hubcap', 50], ['Rare', '#5ab4ff', 'Glow Yo-Yo', 120],
  ['Epic', '#c77dff', 'Moon Rock Soda', 250], ['Legendary', '#ffb000', 'The Golden Cassette', 600],
];
export const makeCrates = () => Array.from({ length: 14 }, (_, i) => ({ x: [2.8, -1, -3, 1, 0][i % 5], z: -185 - i * 115 }));
