// Trip badges, adapted from Gale Catch's achievements list
const KEY = 'rearview-badges';
export const BADGES = [
  ['🏠 Home Again', (g) => g.state === 'arrived'], ['📷 Shutterbug', (g) => g.got.length >= 8],
  ['💥 Scrap Happy', (g) => g.crates.filter((c) => c.hit).length >= 6], ['🚗 Paint Swapper', (g) => g.close >= 4],
  ['🤝 Good Company', (g) => g.met.length >= 3], ['⏳ Time to Spare', (g) => g.state === 'arrived' && g.time >= 20],
];
export function award(g) {
  let have = [];
  try { have = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const all = BADGES.filter(([name, test]) => have.includes(name) || test(g)).map(([name]) => name);
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
  return all;
}
