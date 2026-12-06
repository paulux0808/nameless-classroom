// Plain data shared by the head's shape (build time) and its painted face (run time).
/** Every knob is a multiplier around 1 (a typical adult man). */
export const FACE_DEFAULT = {
  w: 1, jaw: 1, chin: 1, chinW: 1, brow: 1, cheek: 1, bone: 1,
  nose: 1, noseW: 1, noseTip: 1, noseLift: 0,
  lips: 1, mouthW: 1, smile: 0.2,
  gap: 1, eyeSize: 1, age: 0.3,
};
export const faceOf = (spec = {}) => ({ ...FACE_DEFAULT, ...spec });

/** Where the painted face sits: the head seen from the front, millimetres per pixel = 1000 * (x1 - x0) / px. */
export const FACE_UV = { x0: -0.092, x1: 0.092, y0: -0.124, y1: 0.100, px: 368, py: 448 };


/** What the painter needs, drawn from one description of a person. */
export function paintSpec(head) {
  const F = faceOf(head.face);
  return {
    skin: head.skin, seed: head.seed, age: head.age ?? 0.3, stubble: head.stubble ?? 0, stubbleColor: head.stubbleColor,
    eyeColor: head.eyeColor, brow: head.brow, lips: head.lips, tilt: head.tilt,
    eyeSize: F.eyeSize, gap: F.gap, mouthW: F.mouthW, smile: F.smile, lipFull: F.lips,
  };
}
