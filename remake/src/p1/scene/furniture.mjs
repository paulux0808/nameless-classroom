// Desks, chairs, teacher's desk, platform, cabinet.
import { rbox, tube, slab, puck, V3, bar } from '../../kit/shapes.mjs';
import * as THREE from 'three';
import { C } from './palette.mjs';

const legPaint = { mat: 'matte', color: C.steel, jitter: 0.01 };

/** Pupil's desk, front edge toward -z. Top surface at y = 0.74. */
export function studentDesk(b, pos, ry = 0) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.66, 0.032, 0.46, 0.012, 3), { mat: 'wood', color: C.desk, pos: [0, 0.724, 0], density: 1.5, jitter: 0.04 });
    b.add(rbox(0.668, 0.014, 0.468, 0.006), { mat: 'matte', color: C.deskEdge, pos: [0, 0.703, 0] });
    // book shelf under the top
    b.add(rbox(0.56, 0.014, 0.3, 0.005), { mat: 'wood', color: C.oak, pos: [0, 0.57, -0.02], density: 0.6 });
    for (const x of [-0.292, 0.292]) {
      // side frame: floor foot -> up -> under the top -> down -> floor foot
      b.add(tube([[x, 0.02, -0.18], [x, 0.69, -0.17], [x, 0.69, 0.17], [x, 0.02, 0.18]], 0.0155, 0.05, 10), legPaint);
      b.add(tube([[x, 0.16, -0.178], [x, 0.16, 0.178]], 0.01, 0.02, 8), legPaint);
      for (const z of [-0.18, 0.18]) {
        b.add(puck(0.019, 0.028, 0.006, 12), { mat: 'matte', color: C.rubber, pos: [x, 0, z] });
      }
      b.add(bar(V3(x, 0.57, -0.15), V3(x, 0.69, -0.15), 0.008, 8), legPaint);
    }
    b.add(tube([[-0.292, 0.16, 0.1], [0.292, 0.16, 0.1]], 0.01, 0.02, 8), legPaint);
  });
}

function curvedBoard(width, height, thick, sag) {
  // centre bows toward +z, away from the sitter, so the ends wrap round the back
  const s = new THREE.Shape();
  const hw = width / 2;
  s.moveTo(-hw, 0);
  s.quadraticCurveTo(0, sag * 2, hw, 0);
  s.lineTo(hw, thick);
  s.quadraticCurveTo(0, sag * 2 + thick, -hw, thick);
  s.closePath();
  const g = slab(s, height, 0.006, 16);
  g.rotateX(Math.PI / 2); // shape y -> +z, extrusion -> vertical
  return g;
}

/** Pupil's chair; the sitter faces -z, so the backrest is at +z. */
export function chair(b, pos, ry = 0) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.38, 0.028, 0.37, 0.013, 3), { mat: 'wood', color: C.desk, pos: [0, 0.43, 0], jitter: 0.05, density: 1.1 });
    b.add(curvedBoard(0.37, 0.14, 0.018, 0.022), { mat: 'wood', color: C.desk, pos: [0, 0.73, 0.158], jitter: 0.05 });
    for (const x of [-0.16, 0.16]) {
      b.add(tube([[x * 1.06, 0.015, 0.2], [x, 0.43, 0.16], [x, 0.78, 0.19]], 0.014, 0.09, 10), legPaint);
      b.add(tube([[x * 1.06, 0.015, -0.19], [x, 0.4, -0.155], [x, 0.4, 0.15]], 0.014, 0.04, 10), legPaint);
      for (const z of [0.2, -0.19]) b.add(puck(0.018, 0.025, 0.006, 12), { mat: 'matte', color: C.rubber, pos: [x * 1.06, 0, z] });
    }
    b.add(tube([[-0.165, 0.22, 0.178], [0.165, 0.22, 0.178]], 0.009, 0.02, 8), legPaint);
  });
}

/** Low wooden step in front of the blackboard. */
export function platform(b) {
  b.add(rbox(3.7, 0.14, 0.86, 0.018), { mat: 'wood', color: C.oak, pos: [3.1, 0.07, 0.43], density: 0.9 });
  b.add(rbox(3.72, 0.03, 0.03, 0.01), { mat: 'wood', color: C.walnut, pos: [3.1, 0.125, 0.86] });
}

/** Teacher's desk standing on the platform; its panelled front faces the pupils (+z). */
export function teacherDesk(b, pos) {
  const wood = { mat: 'wood', color: C.oakDark, density: 1.1 };
  b.at({ pos }, () => {
    b.add(rbox(1.16, 0.05, 0.6, 0.016, 3), { mat: 'wood', color: C.oak, pos: [0, 0.755, 0], density: 1.4 });
    b.add(rbox(1.08, 0.018, 0.54, 0.006), { ...wood, color: C.walnut, pos: [0, 0.722, 0] });
    b.add(rbox(1.04, 0.62, 0.025, 0.006), { ...wood, pos: [0, 0.4, 0.235] });
    for (const x of [-0.255, 0.255]) {
      b.add(rbox(0.42, 0.44, 0.014, 0.006), { ...wood, color: C.oak, pos: [x, 0.43, 0.252] });
      b.add(rbox(0.34, 0.36, 0.012, 0.006), { ...wood, color: C.walnut, pos: [x, 0.43, 0.262] });
    }
    for (const x of [-0.52, 0.52]) {
      b.add(rbox(0.05, 0.71, 0.52, 0.01), { ...wood, pos: [x, 0.355, 0] });
      b.add(rbox(0.07, 0.07, 0.56, 0.012), { ...wood, color: C.walnut, pos: [x, 0.035, 0] });
    }
    // drawers on the teacher's side
    for (let i = 0; i < 3; i++) {
      const y = 0.64 - i * 0.2;
      b.add(rbox(0.34, 0.18, 0.02, 0.008), { ...wood, pos: [0.31, y, -0.23] });
      b.add(puck(0.014, 0.022, 0.006, 12), { mat: 'metal', color: C.brass, pos: [0.31, y, -0.24], rot: [-Math.PI / 2, 0, 0] });
    }
  });
}

/** Cupboard against the front wall, right of the blackboard. */
export function cabinet(b, pos) {
  const wood = { mat: 'wood', color: C.oakDark, density: 0.9 };
  b.at({ pos }, () => {
    b.add(rbox(0.82, 0.84, 0.4, 0.012), { ...wood, pos: [0, 0.5, 0] });
    b.add(rbox(0.88, 0.04, 0.45, 0.012), { ...wood, color: C.oak, pos: [0, 0.94, 0.01] });
    b.add(rbox(0.84, 0.08, 0.42, 0.012), { ...wood, color: C.walnut, pos: [0, 0.04, 0] });
    for (const x of [-0.2, 0.2]) {
      b.add(rbox(0.37, 0.7, 0.022, 0.008), { ...wood, color: C.oak, pos: [x, 0.5, 0.205] });
      b.add(rbox(0.27, 0.58, 0.012, 0.006), { ...wood, color: C.oakDark, pos: [x, 0.5, 0.218] });
      b.add(puck(0.013, 0.025, 0.006, 12), { mat: 'metal', color: C.brass, pos: [x - Math.sign(x) * 0.14, 0.52, 0.222], rot: [Math.PI / 2, 0, 0] });
    }
  });
}
