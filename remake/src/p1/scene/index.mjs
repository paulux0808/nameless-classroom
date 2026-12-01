// Part 1 room: the front-left corner of the classroom. Layout, lights, viewpoints.
import { Builder } from '../../kit/builder.mjs';
import { buildRoom, ROOM } from './room.mjs';
import { studentDesk, chair, platform, teacherDesk, cabinet } from './furniture.mjs';
import * as P from './props.mjs';
import { C } from './palette.mjs';
import { SCIENTISTS } from '../story.js';

export function build() {
  const b = new Builder(20260108);
  buildRoom(b);

  // front wall
  platform(b);
  P.blackboard(b);
  P.clock(b, [3.05, 2.6]);
  P.starChart(b, [0.78, 1.72]);
  P.sciFrames(b, [5.42, 1.82], SCIENTISTS);
  P.noticeBoard(b, 4.95);

  // teacher's desk on the platform
  b.hotspot('teacher', () => {
    teacherDesk(b, [4.3, 0.14, 0.5]);
    P.computer(b, [4.12, 0.92, 0.42]);
    P.globe(b, [4.68, 0.92, 0.44]);
  });
  P.pencilCup(b, [3.86, 0.92, 0.62]);
  let top = 0.92;
  top += P.lyingBook(b, [3.84, top, 0.36], 0.12, [0.22, 0.035, 0.16], C.bluebook);
  top += P.lyingBook(b, [3.845, top, 0.362], -0.1, [0.2, 0.028, 0.15], C.redbook);
  P.lyingBook(b, [3.84, top, 0.36], 0.28, [0.17, 0.024, 0.13], C.greenbook);

  cabinet(b, [5.86, 0, 0.24]);
  P.orrery(b, [5.72, 0.96, 0.24]);
  P.bookRow(b, [5.98, 0.96, 0.2], [0.035, 0.028, 0.042, 0.03, 0.036], [C.redbook, C.bluebook, C.yellowbook, C.greenbook, C.walnut]);

  // the model eight on the platform under the board; its crew boards it later
  b.hotspot('boat', () => {
    P.racingShell(b, [2.71, 0.44, 0.46], 0.3);
    b.group('crew', [2.71, 0.44, 0.46], () => P.crewPegs(b, [2.71, 0.44, 0.46]));
  }, 0.02);

  // pupils' desks: three rows of two, the same as the seating chart on the board
  const desks = [
    { p: [1.55, 0, 1.52], r: -0.02, c: [0.0, 0.43, 0.03] },
    { p: [3.02, 0, 1.5], r: 0.015, c: [0.03, 0.44, -0.06] },
    { p: [1.55, 0, 2.72], r: 0.02, c: [0.02, 0.43, -0.03] },
    { p: [3.02, 0, 2.7], r: -0.035, c: [-0.04, 0.46, 0.1] },
    { p: [1.52, 0, 4.05], r: -0.015, c: [0.0, 0.42, 0.04] },
    { p: [3.08, 0, 4.02], r: 0.05, c: [0.03, 0.5, -0.14] },
  ];
  for (const d of desks) {
    studentDesk(b, d.p, d.r);
    chair(b, [d.p[0] + d.c[0], 0, d.p[2] + d.c[1]], d.r + d.c[2]);
  }
  // folded notes on the other pupils' desks; shown only in the second chapter
  b.group('notes', [0, 0.74, 0], () => {
    for (const [id, pos, ry] of [
      ['peter', [1.6, 0.74, 1.55], 0.18], ['dave', [2.98, 0.74, 1.53], -0.12], ['andy', [3.24, 0.74, 2.77], 0.3],
      ['simon', [1.71, 0.74, 4.0], -0.22], ['nick', [3.06, 0.74, 4.02], 0.1],
    ]) b.hotspot(`note-${id}`, () => P.foldedNote(b, pos, ry), 0.035);
  });
  b.hotspot('sweets', () => P.sweetsBag(b, [-0.05, 0.9385, 2.62]), 0.03);
  b.group('clipboard', [1.58, 0.74, 1.52], () => {
    b.hotspot('clipboard', () => P.clipboard(b, [1.58, 0.74, 1.52], 0.16), 0.03);
  });
  // the fourth chapter puts a dotted balloon on the same desk
  b.group('balloon', [1.56, 0.755, 1.52], () => {
    b.hotspot('balloon', () => P.balloonSkin(b, [1.56, 0.755, 1.52]), 0.02);
  });
  b.group('balloonRing', [1.56, 0.74, 1.52], () => P.balloonRing(b, [1.56, 0.74, 1.52]));
  // the fifth: the priest's map on that desk, and a star under the teacher's globe
  b.group('priestMap', [1.55, 0.74, 1.53], () => {
    b.hotspot('priestMap', () => P.priestMap(b, [1.55, 0.74, 1.53], 0.09), 0.03);
  });
  b.group('globeStar', [4.55, 0.926, 0.63], () => P.globeStar(b, [4.55, 0.926, 0.63]));
  // the sixth: the editor's sheet on the front desk, and the book once printed
  b.group('editorNote', [1.55, 0.74, 1.53], () => {
    b.hotspot('editorNote', () => P.editorNote(b, [1.55, 0.74, 1.53], -0.08), 0.03);
  });
  b.group('newBook', [4.55, 0.92, 0.63], () => P.newBook(b, [4.55, 0.92, 0.63], 0.22));
  b.group('bookStar', [4.58, 0.969, 0.66], () => P.bookStar(b, [4.58, 0.969, 0.66]));
  // the seventh: the interpreter's envelope on the front-left desk, the dictionary on the back desk, nearest the viewer
  b.group('airmail', [1.55, 0.74, 1.53], () => {
    b.hotspot('airmail', () => P.airmail(b, [1.55, 0.74, 1.53], 0.12), 0.03);
  });
  b.group('dictionary', [3.08, 0.74, 4.02], () => {
    b.hotspot('dictionary', () => P.dictionary(b, [3.08, 0.74, 4.02], 0.2), 0.02);
  });
  b.group('dictStar', [3.08, 0.8, 4.02], () => P.dictStar(b, [3.08, 0.8, 4.02]));
  // the eighth: the technician's manual on the front-left desk, and the first-aid case that lands on the teacher's desk
  b.group('manual', [1.55, 0.74, 1.53], () => {
    b.hotspot('manual', () => P.manual(b, [1.55, 0.74, 1.53], -0.05), 0.03);
  });
  b.hotspot('kit', () => P.firstAidKit(b, [4.52, 0.92, 0.63], 0.14), 0.03);
  P.diary(b, [1.53, 0.74, 2.73], 0.06);
  P.lockBox(b, [3.02, 0.74, 2.68], -0.1);
  P.lyingBook(b, [1.5, 0.74, 4.06], 0.4, [0.2, 0.03, 0.15], C.yellowbook);

  // by the windows
  P.telescope(b, [0.72, 1.42]);
  P.floorPlant(b, [0.42, 0.42]);
  P.sillPlant(b, [-0.05, 0.9385, 3.28]);
  let st = 0.9385;
  st += P.lyingBook(b, [-0.07, st, 1.98], 1.62, [0.17, 0.028, 0.12], C.redbook);
  P.lyingBook(b, [-0.07, st, 1.97], 1.46, [0.15, 0.022, 0.11], C.bluebook);

  P.pendantLamp(b, [2.15, 2.44, 2.35]);
  P.pendantLamp(b, [4.3, 2.44, 3.9]);
  // soft fill from the unseen back of the room, so nothing sinks into black
  b.light({ pos: [5.6, 2.55, 5.4], radius: 0.5, color: [3.4, 3.1, 2.8] });
  b.light({ pos: [1.6, 2.7, 5.7], radius: 0.5, color: [2.0, 2.1, 2.4] });

  defineViews(b);
  return b;
}

/**
 * Each viewpoint has a camera position, a look target and the width/height (metres)
 * that must stay visible at the target. `tall` overrides apply to portrait screens.
 */
function defineViews(b) {
  b.view('home', {
    title: '교실', pos: [4.75, 1.86, 5.05], look: [2.15, 1.05, 1.35], frame: [4.1, 2.35], yaw: 0.42, pitch: 0.16, exposure: 0.9,
    tall: { pos: [3.55, 2.12, 5.45], look: [2.2, 0.92, 1.85], frame: [2.6, 3.5], yaw: 0.6 },
  });
  // `title` is shown to the player; `back` is where the back button leads (default: home)
  b.view('diary', { title: '일기장', pos: [1.545, 1.5, 3.0], look: [1.54, 0.765, 2.735], frame: [0.5, 0.38], exposure: 0.52 });
  b.view('box', { title: '나무 상자', pos: [3.12, 1.28, 3.2], look: [3.02, 0.8, 2.69], frame: [0.46, 0.36], exposure: 0.8 });
  b.view('telescope', {
    title: '망원경', pos: [1.88, 1.34, 2.42], look: [0.72, 0.9, 1.44], frame: [0.9, 1.14],
  });
  b.view('board', { title: '칠판', pos: [3.05, 1.66, 2.9], look: [3.05, 1.6, 0], frame: [3.12, 1.55], yaw: 0.3 });
  b.view('frames', { title: '과학자 액자', pos: [5.3, 1.84, 2.05], look: [5.42, 1.82, 0], frame: [1.36, 1.16] });
  b.view('teacher', { title: '교탁', pos: [4.05, 1.7, 2.1], look: [4.3, 1.02, 0.5], frame: [1.4, 1.0] });
  b.view('stars', { title: '별자리 그림', pos: [1.35, 1.72, 1.9], look: [0.78, 1.72, 0], frame: [1.05, 1.3] });
  b.view('boat', {
    title: '보트', pos: [2.71, 1.42, 1.9], look: [2.71, 0.5, 0.46], frame: [1.86, 0.8], exposure: 0.8,
    tall: { pos: [4.4, 1.55, 1.75], look: [2.74, 0.42, 0.44], frame: [1.24, 1.3] },
  });
}

export { ROOM };
