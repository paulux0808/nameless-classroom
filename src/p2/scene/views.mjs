// Where the camera stands: one hub in each room, a close view for each person, and a few
// waypoints so that walking from room to room goes through the doorways.
import { ROOMS } from './layout.mjs';

const bounds = (room, margin = 0.22) => {
  const r = ROOMS[room];
  return [[r.x0 + margin, 0.6, r.z0 + margin], [r.x1 - margin, 2.8, r.z1 - margin]];
};

export function buildViews(b) {
  const hub = (name, title, room, pos, look, frame, extra = {}) =>
    b.view(name, { title, hub: true, pos, look, frame, bounds: bounds(room), ...extra });
  const close = (name, title, room, pos, look, frame, extra = {}) =>
    b.view(name, { title, pos, look, frame, bounds: bounds(room), back: room === 'office' ? 'home' : room, ...extra });
  const via = (name, pos, look, extra = {}) => b.view(name, { title: name, hub: true, pos, look, frame: [3, 2.4], fov: 64, ...extra });

  // ---- the office (where the day starts)
  hub('home', '사무실', 'office', [5.9, 1.55, 8.95], [2.0, 1.0, 12.6], [6, 3.6], { yaw: 0.3 });
  via('wOffice', [3.2, 1.55, 9.3], [3.2, 1.5, 6.4]);

  // ---- the hall
  hub('hall', '복도', 'hall', [1.2, 1.55, 7.2], [10.0, 1.5, 7.2], [8, 3.2], { yaw: 0.3 });
  hub('hallEast', '복도', 'hall', [15.5, 1.55, 7.2], [7.0, 1.5, 7.2], [8, 3.2], { yaw: 0.3 });
  via('xOffice', [3.2, 1.55, 9.0], [3.2, 1.5, 7.0]);
  via('xHallOffice', [3.2, 1.55, 7.3], [1.5, 1.5, 7.2]);
  via('xTheory', [4.4, 1.55, 6.2], [4.4, 1.5, 8.0]);
  via('xHallTheory', [4.4, 1.55, 7.15], [2.0, 1.5, 7.2]);
  via('xLab', [13.0, 1.55, 6.2], [13.0, 1.5, 8.0]);
  via('xHallLab', [13.0, 1.55, 7.15], [15.0, 1.5, 7.2]);
  via('xShop', [11.3, 1.55, 8.9], [11.3, 1.5, 7.0]);
  via('xHallShop', [11.3, 1.55, 7.3], [14.0, 1.5, 7.2]);
  via('wHallOffice', [3.2, 1.55, 7.25], [3.2, 1.45, 10.4]);
  via('wOfficeIn', [3.2, 1.55, 9.4], [4.2, 1.2, 12.0]);
  via('wHallTheory', [4.4, 1.55, 7.15], [4.4, 1.5, 4.6]);
  via('wHallLab', [13.0, 1.55, 7.15], [13.0, 1.5, 4.6]);
  via('wHallShop', [11.3, 1.55, 7.25], [11.3, 1.5, 10.6]);
  via('wHallExit', [15.4, 1.55, 7.15], [18.0, 1.5, 7.15]);

  // ---- the theory room
  hub('theory', '이론부', 'theory', [4.4, 1.55, 5.3], [4.9, 1.2, 2.0], [7, 3], { yaw: 0.3 });
  close('hans', '한스', 'theory', [3.7, 1.55, 4.6], [2.55, 1.15, 2.5], [3.2, 2.2], { tall: { frame: [1.7, 2.1] } });
  close('john', '존', 'theory', [5.3, 1.55, 4.7], [5.3, 1.1, 2.1], [2.8, 2.0], { tall: { frame: [1.6, 2.0] } });
  close('richard', '리처드', 'theory', [6.5, 1.55, 4.8], [8.2, 1.15, 2.7], [3.2, 2.1], { tall: { frame: [1.7, 2.0] } });

  // ---- the measuring room
  hub('lab', '측정실', 'lab', [13.0, 1.55, 5.4], [13.0, 1.15, 2.0], [6, 3], { yaw: 0.3 });
  close('emilio', '에밀리오', 'lab', [13.0, 1.55, 4.9], [13.0, 1.1, 2.7], [2.8, 2.0], { tall: { frame: [1.7, 2.0] } });

  // ---- the shop
  hub('shop', '공작소', 'shop', [11.3, 1.55, 9.0], [11.3, 1.2, 12.3], [8, 3], { yaw: 0.3 });
  close('george', '조지', 'shop', [9.6, 1.55, 9.8], [8.9, 1.1, 12.6], [2.8, 2.1], { tall: { frame: [1.8, 2.1] } });
  close('luis', '루이스', 'shop', [13.4, 1.55, 9.8], [14.2, 1.1, 12.6], [2.8, 2.1], { tall: { frame: [1.8, 2.1] } });

  // ---- the shelter at the test site
  hub('hut', '벙커', 'hut', [19.6, 1.55, 4.8], [23.2, 1.2, 2.2], [6, 3], { yaw: 0.3 });
  close('kenneth', '케네스', 'hut', [22.0, 1.55, 3.4], [22.8, 1.15, 1.3], [3.0, 2.1], { tall: { frame: [1.8, 2.1] }, back: 'hut' });
  close('enrico', '엔리코', 'hut', [21.6, 1.55, 3.0], [23.4, 1.0, 4.0], [3.0, 2.1], { tall: { frame: [1.8, 2.1] }, back: 'hut' });

  // ---- home
  hub('homeEnd', '집', 'home', [24.5, 1.55, 13.0], [21.8, 1.0, 10.4], [6, 3], { yaw: 0.3 });
}
