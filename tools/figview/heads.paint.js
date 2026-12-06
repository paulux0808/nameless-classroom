import { paintFace } from '../../src/kit/figure/facepaint.mjs';
import { paintSpec } from '../../src/kit/figure/facespec.mjs';
import { SPECS } from './heads.mjs';
export const PAINTERS = Object.fromEntries(Object.entries(SPECS).map(([id, S]) => [`face_${id}`, (ctx, w, h) => paintFace(ctx, w, h, paintSpec(S))]));
