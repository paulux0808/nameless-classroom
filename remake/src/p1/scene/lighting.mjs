// Late-afternoon light used by the baker (linear values, irradiance units).
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const times = (c, k) => c.map((x) => x * k);

export const LIGHTING = {
  sunDir: norm([-1.0, 0.86, 0.33]),
  sunColor: times([1.0, 0.83, 0.62], 8.5),
  sunSpread: 0.016,
  skyZenith: times([0.52, 0.7, 1.0], 17.0),
  skyHorizon: times([1.0, 0.92, 0.8], 18.0),
  ground: times([0.45, 0.38, 0.27], 6.0),
};
