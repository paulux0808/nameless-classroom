// Plan of the winter (metres; x east, z south). A row of five rooms along the north side of a snowy street,
// and one more cottage far away to the east (the player is carried there, not walked).
export const H = 3.6; // ceiling height of the rooms
export const T = 0.3; // wall thickness
export const FRONT = 6.0; // centre line of the street wall of the row
export const FACADE_H = 7.4; // how tall the row stands over the street

const h = T / 2;
export const ROW = ['lecture', 'obs', 'study', 'drawing', 'press'];
export const EDGES = [0, 7.2, 14.2, 21.6, 28.6, 36.0]; // wall centre lines between the five rooms
export const ROOMS = Object.fromEntries(ROW.map((name, i) => [name, { x0: EDGES[i] + h, x1: EDGES[i + 1] - h, z0: h, z1: FRONT - h }]));
ROOMS.cottage = { x0: 150.15, x1: 156.45, z0: 0.15, z1: 5.15 };

/** Openings: a0..a1 along the wall, y0..y1 in height. */
export const DOOR = (a0, a1) => ({ a0, a1, y0: 0, y1: 2.5 });
export const WINDOW = (a0, a1, y0 = 0.82, y1 = 2.78) => ({ a0, a1, y0, y1 });

/** The street wall of each room: its door by the west end, two windows beyond it. */
export const FRONTS = Object.fromEntries(ROW.map((name, i) => {
  const x = EDGES[i];
  return [name, [DOOR(x + 0.95, x + 2.05), WINDOW(x + 2.95, x + 4.25), WINDOW(x + 4.95, x + 6.25)]];
}));
export const doorX = (name) => (FRONTS[name][0].a0 + FRONTS[name][0].a1) / 2;

// the street
export const STREET = { x0: -16, x1: 52, z0: FRONT + h, z1: 14.4 };
export const SOUTH = { z: 14.6, x0: -14, x1: 50, h: 8.8 }; // the houses across the street

// the shell the lightmap unwrapper culls against: nothing in this scene lies flat on it
export const ROOM = { w: 1000, d: 1000, h: 1000 };
