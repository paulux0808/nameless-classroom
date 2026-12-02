// Part 3: Berlin, winter 1828-29. One baked scene holding a street under the open sky and the rooms along it,
// plus a cottage far to the east; the camera walks between them.
import { Builder } from '../../kit/builder.mjs';
import { quad, bar, puck, sphere, lathe, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import * as P from './props.mjs';
import { C } from './palette.mjs';
import { H, T, ROW, EDGES, ROOMS, FRONTS, FRONT, FACADE_H, ROOM, doorX } from './layout.mjs';
import { shell, wallFace, reveals, casing, windowUnit, skirting, rail, crown, level } from './shell.mjs';
import { buildStreet, KERB } from './street.mjs';
import { buildStudy } from './study.mjs';
import { buildLecture } from './lecture.mjs';
import { buildObs } from './obs.mjs';
import { buildDrawing } from './drawing.mjs';
import { buildPress } from './press.mjs';
import { buildCottage, HC } from './cottage.mjs';
import { buildViews } from './views.mjs';

export { ROOM };

// the inside of each room: paint below the rail, paper above it; and the colour of its street front
const STYLE = {
  lecture: { lower: '#6b5a3d', upper: '#dccfab', dado: 1.0, mat: 'plaster', lowerMat: 'wood', floor: ['floor', '#8d6c46'], front: C.stuccoRose },
  obs: { lower: '#3b4a5c', upper: '#a9b7c4', dado: 1.0, mat: 'plaster', lowerMat: 'wood', floor: ['floor', '#7a5b3b'], front: C.stuccoSage },
  study: { lower: '#3a2a20', upper: '#667f68', dado: 1.05, mat: 'plaster', lowerMat: 'wood', floor: ['floor', '#6e4c31'], front: C.stucco },
  drawing: { lower: '#5a4630', upper: '#dcc795', dado: 1.0, mat: 'plaster', lowerMat: 'wood', floor: ['floor', '#8a6a45'], front: C.stuccoGrey },
  press: { lower: '#3d3f38', upper: '#abb39e', dado: 1.0, mat: 'plaster', lowerMat: 'wood', floor: ['concrete', '#a49f92'], front: C.stuccoRose },
  cottage: { lower: '#a88b5c', upper: '#b79a69', dado: 0, mat: 'wood', lowerMat: 'wood', floor: ['wood', '#9a7a50'], front: C.pine },
};

/** The four inner faces of a room; `openingsBySide` lists the sides that hold openings. */
function roomFaces(b, name, openingsBySide = {}, h = H) {
  const r = ROOMS[name], style = STYLE[name];
  const sides = [
    { side: 'west', axis: 'z', at: r.x0, from: r.z0, to: r.z1, facing: 1 },
    { side: 'east', axis: 'z', at: r.x1, from: r.z0, to: r.z1, facing: -1 },
    { side: 'north', axis: 'x', at: r.z0, from: r.x0, to: r.x1, facing: 1 },
    { side: 'south', axis: 'x', at: r.z1, from: r.x0, to: r.x1, facing: -1 },
  ];
  for (const s of sides) {
    const openings = openingsBySide[s.side] || [];
    wallFace(b, { ...s, h, openings, style });
    skirting(b, { ...s, openings, color: C.walnut, height: 0.16 });
    if (style.dado > 0.5) rail(b, { ...s, y: style.dado, openings });
  }
}

/** A doorway or window through the wall whose centre line is `at`. */
function cut(b, { axis, at, o, sides, window = null }) {
  reveals(b, { axis, at, t: T, o, color: C.trim });
  casing(b, { axis, at, t: T, o, sides });
  if (window) windowUnit(b, { axis, at, t: T, o, inside: window });
}

/** The front of the row seen from the street: a stuccoed wall two floors high, doors with steps, lamps, cornice. */
function streetFront(b) {
  const zf = FRONT + T / 2;
  ROW.forEach((name, i) => {
    const x0 = EDGES[i], x1 = EDGES[i + 1];
    const style = STYLE[name];
    const openings = FRONTS[name];
    wallFace(b, { axis: 'x', at: zf, from: x0 + (i === 0 ? -T / 2 : T / 2 + 0.0), to: x1 - (i === ROW.length - 1 ? -T / 2 : T / 2), facing: 1, h: FACADE_H, openings, style: { lower: C.stuccoShade, upper: style.front, dado: 1.0, mat: 'plaster', density: 0.5 } });
    const door = openings[0];
    const xd = (door.a0 + door.a1) / 2;
    // a stone step, the lantern over the door: together they are what the player taps to go in
    b.hotspot(`door_${name}`, () => {
      b.add(rbox(1.7, KERB + 0.04, 0.8, 0.02, 1), { mat: 'plaster', color: '#a8a496', pos: [xd, (KERB + 0.04) / 2, zf + 0.4], density: 0.6 });
      b.add(rbox(1.4, 0.08, 0.5, 0.02, 1), { mat: 'plaster', color: '#b3afa0', pos: [xd, KERB + 0.08, zf + 0.25], density: 0.6 });
      b.add(bar(V3(xd + 0.65, 3.15, zf), V3(xd + 0.65, 3.15, zf + 0.34), 0.015, 5), { mat: 'metal', color: C.iron, density: 0.3 });
      b.add(rbox(0.2, 0.3, 0.2, 0.015, 1), { mat: 'matte', color: '#ffe3a6', emissive: [1.8, 1.25, 0.55], receive: false, pos: [xd + 0.65, 3.0, zf + 0.32], density: 0.3 });
      b.add(rbox(0.26, 0.05, 0.26, 0.01, 1), { mat: 'metal', color: C.iron, pos: [xd + 0.65, 3.18, zf + 0.32], density: 0.3 });
    }, 0.05);
    b.light({ pos: [xd + 0.65, 3.0, zf + 0.5], radius: 0.1, color: [1.0, 0.66, 0.34].map((v) => v * 9) });
    // the finger-post on the pavement: the player's way along the street
    b.hotspot(`sign_${name}`, () => P.signpost(b, { pos: [x0 + 5.3, KERB, 7.25] }), 0.1);
    // the door leaf, standing open against the wall inside: this is what the player taps to go out
    b.hotspot(`leave_${name}`, () => {
      b.at({ pos: [door.a0 + 0.04, 0, FRONT - T / 2 - 0.02], rot: [0, -Math.PI / 2 + 0.12, 0] }, () => {
        b.add(rbox(1.0, 2.42, 0.045, 0.006), { mat: 'wood', color: '#5a4030', pos: [0.5, 1.21, 0], density: 0.8 });
        for (const y of [0.65, 1.8]) b.add(rbox(0.7, 0.95, 0.014, 0.004, 1), { mat: 'wood', color: '#6b4d38', pos: [0.5, y, 0.028], density: 0.5 });
        b.add(puck(0.025, 0.02, 0.006, 14), { mat: 'metal', color: C.brass, pos: [0.9, 1.05, 0.03], rot: [Math.PI / 2, 0, 0] });
      });
    }, 0.08);
    // upper floor: three windows above the ground floor ones
    const lit = [i % 2 === 0, true, i % 3 === 1];
    FRONTS[name].slice(1).concat([{ a0: x0 + 6.3 - 0.3, a1: x0 + 6.3 + 0.0 }]).slice(0, 2).forEach((o, k) => {
      const wx = (o.a0 + o.a1) / 2, ww = o.a1 - o.a0;
      const on = lit[k];
      const pane = on ? { mat: 'matte', color: '#ffd9a0', emissive: [1.7, 1.1, 0.5], receive: false, density: 0.2, jitter: 0 } : { mat: 'matte', color: C.window, density: 0.2 };
      b.add(rbox(ww, 1.5, 0.03, 0.004, 1), { ...pane, pos: [wx, 5.35, zf + 0.02] });
      const f = { mat: 'wood', color: C.trim, density: 0.4 };
      b.add(rbox(ww + 0.16, 0.08, 0.1, 0.006, 1), { ...f, pos: [wx, 6.15, zf + 0.05] });
      b.add(rbox(ww + 0.24, 0.09, 0.16, 0.006, 1), { ...f, pos: [wx, 4.55, zf + 0.08] });
      for (const s of [-1, 1]) b.add(rbox(0.08, 1.5, 0.1, 0.006, 1), { ...f, pos: [wx + s * (ww / 2 + 0.04), 5.35, zf + 0.05] });
      b.add(rbox(0.04, 1.5, 0.06, 0.004, 1), { ...f, pos: [wx, 5.35, zf + 0.04] });
      b.add(rbox(ww, 0.04, 0.06, 0.004, 1), { ...f, pos: [wx, 5.55, zf + 0.04] });
      b.add(sphere(1, 8, 4), { mat: 'snow', color: C.snow, pos: [wx, 4.62, zf + 0.12], scale: [ww / 2 + 0.1, 0.07, 0.1], density: 0.25, jitter: 0 });
    });
    // string course and cornice with a cap of snow
    b.add(rbox(x1 - x0, 0.16, 0.18, 0.01, 1), { mat: 'plaster', color: C.cornice, pos: [(x0 + x1) / 2, 3.78, zf + 0.08], density: 0.3, jitter: 0 });
    b.add(rbox(x1 - x0 + 0.1, 0.34, 0.5, 0.02, 1), { mat: 'plaster', color: C.cornice, pos: [(x0 + x1) / 2, FACADE_H - 0.17, zf + 0.2], density: 0.3, jitter: 0 });
    b.add(rbox(x1 - x0 + 0.1, 0.16, 0.56, 0.06, 1), { mat: 'snow', color: C.snow, pos: [(x0 + x1) / 2, FACADE_H + 0.08, zf + 0.2], density: 0.3, jitter: 0 });
    // pilaster at the east end of each house
    b.add(rbox(0.36, FACADE_H, 0.2, 0.01, 1), { mat: 'plaster', color: C.cornice, pos: [x1, FACADE_H / 2, zf + 0.08], density: 0.3, jitter: 0 });
  });
  b.add(rbox(0.36, FACADE_H, 0.2, 0.01, 1), { mat: 'plaster', color: C.cornice, pos: [EDGES[0], FACADE_H / 2, zf + 0.08], density: 0.3, jitter: 0 });
  // the two ends of the block
  wallFace(b, { axis: 'z', at: -T / 2, from: -T / 2, to: zf, facing: -1, h: FACADE_H, style: { lower: C.stuccoShade, upper: C.stuccoRose, dado: 1.0, mat: 'plaster', density: 0.2 } });
  wallFace(b, { axis: 'z', at: EDGES[5] + T / 2, from: -T / 2, to: zf, facing: 1, h: FACADE_H, style: { lower: C.stuccoShade, upper: C.stuccoRose, dado: 1.0, mat: 'plaster', density: 0.2 } });
}

export function build() {
  const b = new Builder(18290406);

  // -------- the five rooms of the row: floors, ceilings, walls
  for (const name of ROW) {
    const r = ROOMS[name], st = STYLE[name];
    shell(b, { ...r, h: H, floor: { mat: st.floor[0], color: st.floor[1], name: st.floor[0] }, ceiling: C.ceiling });
    crown(b, { ...r, h: H });
    roomFaces(b, name, { south: FRONTS[name] });
    for (const [k, o] of FRONTS[name].entries()) {
      cut(b, { axis: 'x', at: FRONT, o, sides: [1, -1], window: k === 0 ? null : -1 });
    }
  }
  streetFront(b);

  // -------- the cottage far to the east
  const c = ROOMS.cottage, cs = STYLE.cottage;
  shell(b, { ...c, h: HC, floor: { mat: cs.floor[0], color: cs.floor[1], name: 'wood' }, ceiling: '#a58a5e' });
  const cottageOpen = { south: [{ a0: c.x0 + 0.8, a1: c.x0 + 1.8, y0: 0, y1: 2.1 }], north: [{ a0: c.x0 + 2.55, a1: c.x0 + 4.05, y0: 0.85, y1: 2.15 }] };
  roomFaces(b, 'cottage', cottageOpen, HC);
  cut(b, { axis: 'x', at: c.z1 + 0.15, o: cottageOpen.south[0], sides: [-1] });
  cut(b, { axis: 'x', at: c.z0 - 0.15, o: cottageOpen.north[0], sides: [1], window: 1 });
  b.add(level(c.x0 - 30, c.z1 + 0.15, c.x1 + 30, c.z1 + 20, 0, 1), { mat: 'snow', color: C.snow, density: 0.05, jitter: 0 });
  b.add(level(c.x0 - 30, c.z0 - 0.15 - 20, c.x1 + 30, c.z0 - 0.15, 0, 1), { mat: 'snow', color: C.snow, density: 0.05, jitter: 0 });
  b.art('froland', 17, 7, [1360, 560], { mat: 'sky', receive: false, occlude: false, pos: [(c.x0 + c.x1) / 2 - 0.4, 2.3, -4.0] });

  buildStreet(b);
  buildStudy(b);
  buildLecture(b);
  buildObs(b);
  buildDrawing(b);
  buildPress(b);
  buildCottage(b);
  buildViews(b);
  return b;
}
