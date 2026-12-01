// Dry high-desert light (linear values, irradiance units): a low sun from the south-west.
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const times = (c, k) => c.map((x) => x * k);

export const LIGHTING = {
  sunDir: norm([-0.85, 0.72, 0.5]),
  sunColor: times([1.0, 0.8, 0.55], 9.0),
  sunSpread: 0.016,
  skyZenith: times([0.55, 0.7, 1.0], 15.0),
  skyHorizon: times([1.0, 0.9, 0.75], 17.0),
  ground: times([0.5, 0.4, 0.28], 7.0),
};
