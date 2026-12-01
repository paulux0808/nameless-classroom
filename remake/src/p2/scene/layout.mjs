// Plan of the facility (metres; x east, z south). Wall centre lines first, then what they enclose.
export const H = 3.2; // ceiling height
export const T = 0.2; // wall thickness

export const WALL = {
  west: 0, split: 9.8, shopSplit: 6.6, east: 16.8,
  north: 0, hallN: 6.0, hallS: 8.4, south: 14.0,
};

const h = T / 2;
export const ROOMS = {
  theory: { x0: WALL.west + h, x1: WALL.split - h, z0: WALL.north + h, z1: WALL.hallN - h },
  lab: { x0: WALL.split + h, x1: WALL.east - h, z0: WALL.north + h, z1: WALL.hallN - h },
  hall: { x0: WALL.west + h, x1: WALL.east - h, z0: WALL.hallN + h, z1: WALL.hallS - h },
  office: { x0: WALL.west + h, x1: WALL.shopSplit - h, z0: WALL.hallS + h, z1: WALL.south - h },
  shop: { x0: WALL.shopSplit + h, x1: WALL.east - h, z0: WALL.hallS + h, z1: WALL.south - h },
  // two small buildings out to the east; the player is carried there, not walked
  hut: { x0: 19.2, x1: 25.0, z0: 0.2, z1: 5.2 },
  home: { x0: 19.2, x1: 25.0, z0: 8.6, z1: 13.6 },
};

/** Openings: a0..a1 along the wall, y0..y1 in height. */
export const DOOR = (a0, a1) => ({ a0, a1, y0: 0, y1: 2.15 });
export const WINDOW = (a0, a1, y0 = 0.9, y1 = 2.5) => ({ a0, a1, y0, y1 });

export const OPENINGS = {
  // hall north wall (z = 6.0): doors into the theory room and the lab
  hallN: [DOOR(3.9, 4.9), DOOR(12.5, 13.5)],
  // hall south wall (z = 8.4): doors into the office and the shop
  hallS: [DOOR(2.7, 3.7), DOOR(10.8, 11.8)],
  // east end of the hall: the way out
  exit: [{ a0: 6.55, a1: 7.75, y0: 0, y1: 2.3 }],
  // west end of the hall
  hallWest: [WINDOW(6.45, 7.65)],
  officeWest: [WINDOW(9.55, 10.95), WINDOW(11.75, 13.15)],
  officeSouth: [WINDOW(1.3, 2.7), WINDOW(3.5, 4.9)],
  theoryWest: [WINDOW(1.1, 2.5), WINDOW(3.2, 4.6)],
  theoryNorth: [WINDOW(2.0, 3.4), WINDOW(5.2, 6.6), WINDOW(7.4, 8.8)],
  labNorth: [WINDOW(11.0, 12.4), WINDOW(13.6, 15.0)],
  shopSouth: [WINDOW(8.0, 9.4), WINDOW(11.0, 12.4), WINDOW(14.0, 15.4)],
};

// the bounding box the lightmap unwrapper treats as the shell
export const ROOM = { w: 26, d: 14, h: H };

/** A point on the middle of a doorway, on the given side (for camera paths). */
export const doorway = (wallKey, index) => {
  const o = OPENINGS[wallKey][index];
  return (o.a0 + o.a1) / 2;
};
