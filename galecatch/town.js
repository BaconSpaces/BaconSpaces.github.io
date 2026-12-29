// Street plan shared by the buildings, traffic and people.
export const ROAD = 7;
const steps = (list) => list.slice(1).map((b, i) => [list[i], b]);
const behind = steps([-110, -88, -66, -44, -22, 0, 20, 40, 62, 84, 106]);
const rows = steps([-122, -100, -78, -56]);
const sides = [...steps([-110, -88, -66, -44]), ...steps([40, 62, 84, 106])];
const sideRows = steps([-56, -25, 6, 38]);

/** City blocks as [x0, x1, z0, z1], inside the roads. The launch pad area stays open. */
export const BLOCKS = [...behind.flatMap((x) => rows.map((z) => [x, z])), ...sides.flatMap((x) => sideRows.map((z) => [x, z]))]
  .map(([[a, b], [c, d]]) => [a + ROAD / 2, b - ROAD / 2, c + ROAD / 2, d - ROAD / 2]);

/** Roads as { along: "x" or "z", at, from, to }. */
export const STREETS = [
  ...[-122, -100, -78, -56].map((at) => ({ along: "x", at, from: -110, to: 106 })),
  ...[-25, 6].flatMap((at) => [{ along: "x", at, from: -110, to: -44 }, { along: "x", at, from: 40, to: 106 }]),
  { along: "x", at: 38, from: -110, to: 106 },
  ...[-110, -88, -66, -44, 40, 62, 84, 106].map((at) => ({ along: "z", at, from: -122, to: 38 })),
  ...[-22, 0, 20].map((at) => ({ along: "z", at, from: -122, to: -56 })),
];
