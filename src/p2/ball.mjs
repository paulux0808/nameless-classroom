// The 32-panel ball: 12 pentagons and 20 hexagons (a truncated icosahedron). The same faces
// are used for the model on John's table and for the ball the player turns on screen.
const PHI = (1 + Math.sqrt(5)) / 2;

const cyclic = ([a, b, c]) => [[a, b, c], [c, a, b], [b, c, a]];
const signs = (v) => {
  const out = [];
  for (const sx of v[0] ? [-1, 1] : [1]) for (const sy of v[1] ? [-1, 1] : [1]) for (const sz of v[2] ? [-1, 1] : [1]) out.push([v[0] * sx, v[1] * sy, v[2] * sz]);
  return out;
};
const unique = (list) => {
  const out = [];
  for (const p of list) if (!out.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-6)) out.push(p);
  return out;
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

// 60 corners: the even permutations of three families of coordinates
const FAMILIES = [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]];
const CORNERS = unique(FAMILIES.flatMap((f) => cyclic(f).flatMap(signs))).map((p) => p.map((x) => x / (2 * PHI + 1)));

// 12 pentagon centres (icosahedron corners) and 20 hexagon centres (dodecahedron corners)
const PENTA = unique(cyclic([0, 1, PHI]).flatMap(signs)).map(unit);
const HEXA = unique([...cyclic([1, 1, 1]).flatMap(signs), ...cyclic([1 / PHI, 0, PHI]).flatMap(signs)]).map(unit);

function face(normal, kind) {
  const top = Math.max(...CORNERS.map((p) => dot(p, normal)));
  const verts = CORNERS.filter((p) => dot(p, normal) > top - 1e-4);
  // order the corners round the normal
  const centre = verts.reduce((s, p) => s.map((x, i) => x + p[i] / verts.length), [0, 0, 0]);
  const u = unit(cross(normal, Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const w = cross(normal, u);
  verts.sort((p, q) => Math.atan2(dot(p.map((x, i) => x - centre[i]), w), dot(p.map((x, i) => x - centre[i]), u))
    - Math.atan2(dot(q.map((x, i) => x - centre[i]), w), dot(q.map((x, i) => x - centre[i]), u)));
  return { kind, normal, centre, verts };
}

/** Every panel, in a fixed order: pentagons first. */
export const PANELS = [...PENTA.map((n) => face(n, 5)), ...HEXA.map((n) => face(n, 6))];
export const BALL = { corners: CORNERS, panels: PANELS, pentagons: PENTA.length, hexagons: HEXA.length };

/** Which panels touch the given one along an edge. */
export function neighbours(index) {
  const mine = PANELS[index].verts;
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4;
  return PANELS.map((other, i) => [i, other.verts.filter((p) => mine.some((q) => near(p, q))).length])
    .filter(([i, shared]) => i !== index && shared === 2).map(([i]) => i);
}
