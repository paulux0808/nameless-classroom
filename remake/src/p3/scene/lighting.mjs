// The blue hour of a December afternoon in Berlin, a little after four, linear irradiance values: a deep-blue sky that
// warms to rose-violet at the horizon, only the afterglow of the sun far in the west along the street, and the snow
// lighting everything from below. Lamps and lit windows do the rest.
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const times = (c, k) => c.map((x) => x * k);

export const LIGHTING = {
  sunDir: norm([-0.95, 0.1, 0.3]),
  sunColor: times([1.0, 0.5, 0.36], 0.5),
  sunSpread: 0.2,
  skyZenith: times([0.13, 0.2, 0.42], 1.9),
  skyHorizon: times([0.62, 0.48, 0.62], 1.9),
  ground: times([0.62, 0.68, 0.88], 0.85),
};
