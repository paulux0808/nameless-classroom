// Where the camera stands: three places in the street, one hub in each room, a close view for each person,
// and waypoints just outside and inside each door so that walking from the street into a room goes through it.
import { ROW, EDGES, ROOMS, doorX } from './layout.mjs';
import { HUB_X } from './street.mjs';

const roomBounds = (name, margin = 0.25) => {
  const r = ROOMS[name];
  return [[r.x0 + margin, 0.6, r.z0 + margin], [r.x1 - margin, 2.9, r.z1 - margin]];
};
/** The street is shown a little under-exposed: it is the blue hour, and the lamps and windows should glow. */
const DUSK = 0.5;
const streetBounds = (x0, x1) => [[x0, 0.8, 7.2], [x1, 3.2, 13.9]];

/** Name of the hub of each room ('home' is the study: the first place the player stands). */
export const HUB = { lecture: 'lecture', obs: 'obs', study: 'home', drawing: 'drawing', press: 'press', cottage: 'cottage' };
/** The place in the street from which each house is seen (its door and two windows fill a phone screen). */
export const STREET_OF = Object.fromEntries(ROW.map((name) => [name, `st_${name}`]));

export function buildViews(b) {
  const hub = (name, title, room, pos, look, frame, extra = {}) => b.view(name, { title, hub: true, pos, look, frame, bounds: roomBounds(room), ...extra });
  const close = (name, title, room, pos, look, frame, extra = {}) => b.view(name, { title, pos, look, frame, bounds: roomBounds(room), back: HUB[room], ...extra });
  const via = (name, pos, look, extra = {}) => b.view(name, { title: name, hub: true, pos, look, frame: [3, 2.4], fov: 64, ...extra });

  // ---- the street: one place in front of each house, and two waypoints each for walking along the roadway
  ROW.forEach((name, i) => {
    const x = HUB_X[i];
    b.view(STREET_OF[name], { title: '거리', hub: true, pos: [x, 1.62, 12.9], look: [x + 0.2, 2.4, 6.0], frame: [11, 4.4], tall: { frame: [6.4, 4.2] }, bounds: streetBounds(x - 2, x + 2), yaw: 0.5, exposure: DUSK });
    via(`laneE_${name}`, [x + 0.8, 1.62, 11.0], [x + 8.8, 2.0, 8.2], { exposure: DUSK });
    via(`laneW_${name}`, [x - 0.8, 1.62, 11.0], [x - 8.8, 2.0, 8.2], { exposure: DUSK });
  });

  // ---- the five rooms: a hub each, standing just inside the door
  const rooms = {
    lecture: { title: '강의실', pos: [1.5, 1.55, 5.15], look: [4.3, 1.1, 1.7] },
    obs: { title: '천문대', pos: [8.7, 1.55, 5.15], look: [11.4, 1.1, 1.9] },
    study: { title: '총장실', pos: [15.45, 1.55, 5.15], look: [18.2, 1.0, 1.6] },
    drawing: { title: '제도실', pos: [23.1, 1.55, 5.15], look: [25.5, 1.1, 1.8] },
    press: { title: '편집실', pos: [30.1, 1.55, 5.15], look: [32.4, 1.1, 2.0] },
  };
  for (const name of ROW) {
    const { title, pos, look } = rooms[name];
    hub(HUB[name], title, name, pos, look, [6.4, 3.2], { yaw: 0.3, tall: { frame: [4.2, 3.4] } });
    const xd = doorX(name);
    // in: from the street, up to the door, through it, to the hub
    via(`o_${name}`, [xd, 1.6, 9.8], [xd, 1.7, 6.0]);
    via(`d_${name}`, [xd, 1.6, 6.45], [xd + 0.6, 1.5, 3.0]);
    // out: from the hub to the door, through it, into the street
    via(`x1_${name}`, [xd + 0.1, 1.6, 5.0], [xd, 1.6, 8.5]);
    via(`x2_${name}`, [xd, 1.62, 7.4], [xd + 1.0, 1.7, 11.0], { exposure: DUSK });
  }

  // ---- people
  close('dirichlet', '디리클레', 'lecture', [1.9, 1.55, 4.35], [2.6, 1.25, 1.6], [1.7, 2.1], { tall: { frame: [1.5, 2.1] } });
  close('encke', '엥케', 'obs', [8.95, 1.55, 4.5], [9.75, 1.25, 2.05], [1.7, 2.1], { tall: { frame: [1.5, 2.1] } });
  close('steiner', '슈타이너', 'drawing', [23.3, 1.55, 4.4], [23.75, 1.25, 1.75], [1.7, 2.1], { tall: { frame: [1.5, 2.1] } });
  close('crelle', '크렐레', 'press', [31.7, 1.55, 5.2], [32.7, 1.25, 2.55], [1.9, 2.1], { tall: { frame: [1.6, 2.1] } });
  close('lehrling', '인쇄소 소년', 'press', [30.1, 1.5, 4.5], [30.35, 1.05, 1.75], [1.7, 2.0], { tall: { frame: [1.4, 2.0] } });

  // ---- the cottage far away
  hub('cottage', '프롤란의 오두막', 'cottage', [151.25, 1.5, 4.75], [154.3, 1.0, 1.8], [6, 3], { yaw: 0.3, tall: { frame: [4, 3.2] } });
  close('christine', '크리스틴', 'cottage', [151.6, 1.5, 4.35], [152.75, 1.25, 1.75], [1.7, 2.0], { tall: { frame: [1.5, 2.0] } });
}
