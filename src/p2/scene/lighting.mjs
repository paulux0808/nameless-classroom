// Cold, hard light (linear values, irradiance units): a pale overcast sky and a thin white sun low in the south-west.
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const times = (c, k) => c.map((x) => x * k);

export const LIGHTING = {
  sunDir: norm([-0.85, 0.62, 0.5]),
  sunColor: times([0.82, 0.93, 1.0], 5.0),
  sunSpread: 0.03,
  skyZenith: times([0.5, 0.64, 0.86], 7.0),
  skyHorizon: times([0.72, 0.82, 0.94], 8.5),
  ground: times([0.34, 0.4, 0.46], 3.0),
};
