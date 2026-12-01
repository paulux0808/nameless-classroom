// Part 2: the facility on the mesa. One baked scene holding every room; the camera walks between them.
import { Builder } from '../../kit/builder.mjs';
import { quad } from '../../kit/shapes.mjs';
import { C } from './palette.mjs';
import { H, T, WALL, ROOMS, OPENINGS, ROOM } from './layout.mjs';
import { shell, wallFace, reveals, casing, windowUnit, skirting, rail, ceilingLight, level } from './shell.mjs';
import { buildOffice } from './office.mjs';
import { buildHall } from './hall.mjs';
import { buildTheory } from './theory.mjs';
import { buildLab } from './lab.mjs';
import { buildShop } from './shop.mjs';
import { buildHut } from './hut.mjs';
import { buildHome } from './home.mjs';
import { buildViews } from './views.mjs';

export { ROOM };

// wall styles of each room: paint below the rail, paint above it
const STYLE = {
  office: { lower: C.pine, upper: C.plasterWarm, dado: 1.0, mat: 'plaster', lowerMat: 'wood' },
  hall: { lower: C.olive, upper: C.plaster, dado: 1.1 },
  theory: { lower: C.green, upper: C.plaster, dado: 0.95 },
  lab: { lower: '#cdd8c8', upper: '#e6e7d8', dado: 1.5 },
  shop: { lower: C.oliveDark, upper: C.plasterGrey, dado: 1.2 },
  hut: { lower: C.concrete, upper: C.concrete, dado: 0 },
  home: { lower: '#8a5a45', upper: '#d9c7a3', dado: 0.95 },
};

/** The four inner faces of a room; `solid` lists the sides that hold openings (from layout). */
function roomFaces(b, name, openingsBySide = {}) {
  const r = ROOMS[name], style = STYLE[name];
  const sides = [
    { side: 'west', axis: 'z', at: r.x0, from: r.z0, to: r.z1, facing: 1 },
    { side: 'east', axis: 'z', at: r.x1, from: r.z0, to: r.z1, facing: -1 },
    { side: 'north', axis: 'x', at: r.z0, from: r.x0, to: r.x1, facing: 1 },
    { side: 'south', axis: 'x', at: r.z1, from: r.x0, to: r.x1, facing: -1 },
  ];
  for (const s of sides) {
    const openings = openingsBySide[s.side] || [];
    wallFace(b, { ...s, h: H, openings, style });
    skirting(b, { ...s, openings, color: C.walnut });
    if (style.dado > 0.5 && style.dado < 1.6) rail(b, { ...s, y: style.dado, openings });
  }
}

/** A doorway or window cut through the wall whose centre line is `at`. */
function cut(b, { axis, at, o, trimSides, window = null }) {
  reveals(b, { axis, at, t: T, o, color: C.trim });
  casing(b, { axis, at, t: T, o, sides: trimSides });
  if (window) windowUnit(b, { axis, at, t: T, o, inside: window });
}

/** The painted view beyond windows; unlit and invisible to the light baker. */
function outside(b, { pos, rot }) {
  b.art('outside', 34, 12, [1700, 600], { mat: 'sky', receive: false, occlude: false, pos, rot });
}

export function build() {
  const b = new Builder(19430416);

  // -------- floors and ceilings
  shell(b, { ...ROOMS.office, h: H, floor: { mat: 'floor', color: '#f0e2cf', swapUv: true, name: 'floor' }, beams: { along: 'z', every: 2.2 } });
  shell(b, { ...ROOMS.theory, h: H, floor: { mat: 'floor', color: '#d8c3a3', name: 'floor' }, beams: { along: 'x', every: 2.4, size: [0.14, 0.2] } });
  shell(b, { ...ROOMS.lab, h: H, floor: { mat: 'plaster', color: '#a7ae8a', name: 'lino' } });
  shell(b, { ...ROOMS.shop, h: H, floor: { mat: 'plaster', color: '#a8a493', name: 'concrete' } });
  shell(b, { ...ROOMS.hut, h: H, floor: { mat: 'plaster', color: '#9d9887', name: 'concrete' } });
  shell(b, { ...ROOMS.home, h: H, floor: { mat: 'floor', color: '#e9d9c1', swapUv: true, name: 'floor' }, beams: { along: 'x', every: 2.4 } });
  const hall = ROOMS.hall;
  shell(b, { ...hall, h: H, floor: { mat: 'plaster', color: '#9a9d78', name: 'hallbase' } });

  // -------- faces
  roomFaces(b, 'office', { north: [OPENINGS.hallS[0]], south: OPENINGS.officeSouth, west: OPENINGS.officeWest });
  roomFaces(b, 'theory', { south: [OPENINGS.hallN[0]], north: OPENINGS.theoryNorth, west: OPENINGS.theoryWest });
  roomFaces(b, 'lab', { south: [OPENINGS.hallN[1]], north: OPENINGS.labNorth });
  roomFaces(b, 'shop', { north: [OPENINGS.hallS[1]], south: OPENINGS.shopSouth });
  roomFaces(b, 'hall', { north: OPENINGS.hallN, south: OPENINGS.hallS, west: OPENINGS.hallWest, east: OPENINGS.exit });
  roomFaces(b, 'hut');
  roomFaces(b, 'home');

  // -------- passages and windows
  const both = [1, -1];
  OPENINGS.hallN.forEach((o) => cut(b, { axis: 'x', at: WALL.hallN, o, trimSides: both }));
  OPENINGS.hallS.forEach((o) => cut(b, { axis: 'x', at: WALL.hallS, o, trimSides: both }));
  OPENINGS.exit.forEach((o) => cut(b, { axis: 'z', at: WALL.east, o, trimSides: [-1] }));
  OPENINGS.hallWest.forEach((o) => cut(b, { axis: 'z', at: WALL.west, o, trimSides: [1], window: 1 }));
  OPENINGS.officeWest.forEach((o) => cut(b, { axis: 'z', at: WALL.west, o, trimSides: [1], window: 1 }));
  OPENINGS.theoryWest.forEach((o) => cut(b, { axis: 'z', at: WALL.west, o, trimSides: [1], window: 1 }));
  OPENINGS.officeSouth.forEach((o) => cut(b, { axis: 'x', at: WALL.south, o, trimSides: [-1], window: -1 }));
  OPENINGS.shopSouth.forEach((o) => cut(b, { axis: 'x', at: WALL.south, o, trimSides: [-1], window: -1 }));
  OPENINGS.theoryNorth.forEach((o) => cut(b, { axis: 'x', at: WALL.north, o, trimSides: [1], window: 1 }));
  OPENINGS.labNorth.forEach((o) => cut(b, { axis: 'x', at: WALL.north, o, trimSides: [1], window: 1 }));

  // -------- the view outside every window (far enough away to read as a backdrop)
  outside(b, { pos: [-12, 4.2, 7], rot: [0, Math.PI / 2, 0] });      // west
  outside(b, { pos: [8.4, 4.2, -12], rot: [0, 0, 0] });              // north
  outside(b, { pos: [8.4, 4.2, 26], rot: [0, Math.PI, 0] });         // south
  outside(b, { pos: [32, 4.2, 7], rot: [0, -Math.PI / 2, 0] });      // east, through the doorway

  // -------- rooms
  buildOffice(b);
  buildHall(b);
  buildTheory(b);
  buildLab(b);
  buildShop(b);
  buildHut(b);
  buildHome(b);
  buildViews(b);
  return b;
}
