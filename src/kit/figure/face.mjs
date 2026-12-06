// The shape of a head: a skull, a face with brow, nose, lips and chin, all as one blended solid.
// Eyes, brows, lashes and the mouth line are painted (see facepaint.mjs); everything with volume is here.
import { ell, sph, rod, smin, smax, spread, radialGrid, relaxGrid, gridGeometry } from './sdf.mjs';
import { FACE_DEFAULT, faceOf, FACE_UV } from './facespec.mjs';

export { FACE_DEFAULT, faceOf, FACE_UV };

export function headSDF(F) {
  const eyeX = 0.0315 * F.gap;
  return (px, py, pz) => {
    const x = Math.abs(px), y = py, z = pz;
    // skull and the mass of the face under it
    let d = ell(x, y, z, 0, 0.020, -0.004, 0.0765 * F.w, 0.098, 0.102);
    d = smin(d, ell(x, y, z, 0, -0.045, 0.030, 0.056 * F.w, 0.075, 0.066), 0.03);
    // jaw, chin
    d = smin(d, ell(x, y, z, 0, -0.082, 0.018, 0.047 * F.jaw, 0.038, 0.060), 0.03);
    d = smin(d, rod(x, y, z, 0.050 * F.jaw, -0.064, -0.030, 0.028 * F.chinW, -0.103, 0.050, 0.016, 0.014), 0.02);
    d = smin(d, ell(x, y, z, 0, -0.103, 0.070, 0.021 * F.chinW, 0.016, 0.019 * F.chin), 0.012);
    // cheekbones and the flesh over them
    d = smin(d, ell(x, y, z, 0.056 * F.w, -0.014, 0.046, 0.016 * F.bone, 0.012 * F.bone, 0.022 * F.bone), 0.02);
    d = smin(d, ell(x, y, z, 0.037 * F.w, -0.044, 0.054, 0.021 * F.cheek, 0.023 * F.cheek, 0.023 * F.cheek), 0.025);
    // brow ridge, glabella
    d = smin(d, rod(x, y, z, 0.012, 0.0185, 0.0925, 0.058 * F.w, 0.013, 0.070, 0.0100 * F.brow, 0.0070 * F.brow), 0.014);
    d = smin(d, sph(x, y, z, 0, 0.0185, 0.0905, 0.0105 * F.brow), 0.012);
    // the eye: a recess under the brow with the eyelid dome standing in it
    d = smax(d, -ell(x, y, z, eyeX + 0.0005, 0.003, 0.088, 0.0195 * F.eyeSize, 0.0150 * F.eyeSize, 0.0155), 0.011);
    d = smin(d, ell(x, y, z, eyeX, 0.001, 0.0705, 0.0145 * F.eyeSize, 0.0138 * F.eyeSize, 0.0138), 0.005);
    // nose
    let n = rod(x, y, z, 0, 0.004, 0.0905, 0, -0.031, 0.1075, 0.0066 * F.noseW, 0.0094 * F.noseW);
    n = smin(n, sph(x, y, z, 0, -0.0375, 0.1125 * F.nose + 0.0 + F.noseLift * 0.0, 0.0108 * F.noseTip), 0.008);
    n = smin(n, sph(x, y, z, 0.0110 * F.noseW, -0.0400, 0.1000, 0.0080), 0.008);
    d = smin(d, n, 0.01);
    d = smax(d, -ell(x, y, z, 0.0070 * F.noseW, -0.0445, 0.1020, 0.0034, 0.0026, 0.0042), 0.003);
    // lips follow the curve of the teeth: the corners lie behind the middle
    const my = -0.0668 + 0.0 + F.smile * 0.0;
    let upper = 1, lower = 1;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * 0.027 * F.mouthW, b = ((k + 1) / 4) * 0.027 * F.mouthW;
      const za = 0.1005 - 19 * a * a, zb = 0.1005 - 19 * b * b;
      const ya = my + F.smile * 0.008 * (a / 0.027) ** 2, yb = my + F.smile * 0.008 * (b / 0.027) ** 2;
      upper = Math.min(upper, rod(x, y, z, a, ya + 0.0062, za - 0.0015, b, yb + 0.0062, zb - 0.0015, 0.0040 * F.lips * (1 - k * 0.12)));
      lower = Math.min(lower, rod(x, y, z, a, ya - 0.0066, za - 0.002, b, yb - 0.0066, zb - 0.002, 0.0048 * F.lips * (1 - k * 0.1)));
    }
    d = smin(d, smin(upper, lower, 0.004), 0.007);
    d = smax(d, -ell(x, y, z, 0, my, 0.1055, 0.0252 * F.mouthW, 0.0013, 0.0042), 0.003);              // the line between the lips
    d = smax(d, -ell(x, y, z, 0, -0.0545, 0.1030, 0.0032, 0.0060, 0.0030), 0.003);                  // philtrum
    d = smax(d, -ell(x, y, z, 0, -0.0875, 0.098, 0.014, 0.0042, 0.006), 0.005);                    // under the lower lip
    // the creases from the nose to the corners of the mouth deepen with age
    d = smax(d, -rod(x, y, z, 0.0215, -0.040, 0.0925, 0.034 * F.mouthW, -0.067, 0.0895, 0.0010 + 0.0020 * F.age), 0.008);
    // hollows at the temples, under the cheekbones
    d = smax(d, -ell(x, y, z, 0.078, 0.030, 0.040, 0.008, 0.018, 0.022), 0.02);
    return d;
  };
}

/** Landmarks other parts are fitted to (metres, head space). */
export function landmarks(F) {
  return {
    eye: [0.0315 * F.gap, 0.001, 0.0705],
    brow: 0.0185,
    noseTip: [0, -0.0375, 0.1125 * F.nose],
    mouth: [0, -0.0668, 0.1005],
    chin: [0, -0.115, 0.082],
  };
}

const deg = Math.PI / 180;

/** Angles for the head: dense over the face, sparse at the back. */
export function headAngles(detail = 1.7) {
  const fine = detail * deg, coarse = 9 * deg;
  const thetas = spread(-Math.PI, Math.PI, fine, coarse, -64 * deg, 64 * deg, 22 * deg);
  const phis = spread(-84 * deg, 84 * deg, fine, coarse, -64 * deg, 34 * deg, 18 * deg);
  return { thetas, phis };
}

/**
 * The head cut in two: the front of the face (to be painted) and everything else (plain skin).
 * Both share one grid, so they meet without cracks.
 */
export function headMeshes(F, { skin = [0.9, 0.72, 0.6], detail = 1.7, front = 62 } = {}) {
  const sdf = headSDF(F);
  const { thetas, phis } = headAngles(detail);
  const grid = relaxGrid(radialGrid(sdf, { origin: [0, 0, 0], thetas, phis }));
  const { nc, nr } = grid;
  const inFront = (i, j) => {
    if (j < 0 || j >= nr - 1) return false;
    const i2 = i + 1;
    if (i2 >= nc) return false;
    return thetas[i] >= -front * deg && thetas[i2] <= front * deg && phis[j] >= -68 * deg && phis[j + 1] <= 38 * deg;
  };
  const { x0, x1, y0, y1 } = FACE_UV;
  const uv = (v) => [(grid.pos[v * 3] - x0) / (x1 - x0), (grid.pos[v * 3 + 1] - y0) / (y1 - y0)];
  return {
    grid, sdf,
    face: gridGeometry(grid, { keep: inFront, uv, poles: false }),
    rest: gridGeometry(grid, { keep: (i, j) => !inFront(i, j), paint: () => skin }),
  };
}
