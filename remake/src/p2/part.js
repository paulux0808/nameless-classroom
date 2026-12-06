// Part 2: the project. A facility with rooms to walk between and eight reports to judge.
// The player is the Director: read the note in the tray, walk to the person it names, hear them out,
// settle their puzzle, approve. Three stages (spring and summer of 1944, summer of 1945), then the night at home.
import * as UI from '../common/ui.js';
import { talk } from '../common/talk.js';
import {
  TEXT, NAMES, PHASES, ROOM_OF, ROOM_NAME, PERSON_LABEL, MEMO, PHONE, BOARD, PEOPLE, SHOT, FINALE, HOME, NEXT, TOAST, FLOW, AS_IS,
} from './story.js';
import { offerAsIs } from './widgets/kit.js';
import { PAINTERS } from './art.js';
import { PLACES } from './places.js';
import { RECORD } from './record.js';
import { boardWithPins, bunkerClock } from './paint.js';
import { openMemo, openReport } from './widgets/report.js';
import { openGeiger } from './widgets/geiger.js';
import { openBall } from './widgets/ball.js';
import { openCards } from './widgets/cards.js';
import { openLens } from './widgets/lens.js';
import { openScope } from './widgets/scope.js';
import { openLedger } from './widgets/ledger.js';
import { openWeather } from './widgets/weather.js';
import { openDrop } from './widgets/drop.js';

/** What each person puts on the table. */
const PUZZLE = {
  emilio: openGeiger, john: openBall, richard: openCards, george: openLens,
  luis: openScope, hans: openLedger, kenneth: openWeather, enrico: openDrop,
};
const REPORTS = Object.keys(PUZZLE);
const phaseOf = (id) => PHASES.find((p) => p.reports.includes(id)).n;

// ------------------------------------------------------------------- state ----
const done = (g, id) => g.state.done.includes(id);
const phase = (g) => g.state.phase;
const stage = (g) => Math.min(3, phase(g));
const pending = (g) => (PHASES[stage(g) - 1]?.reports ?? []).filter((id) => !done(g, id));

/** Why a person cannot be dealt with just now ('' when they can). */
function blocked(g, id) {
  if (done(g, id)) return 'done';
  if (phaseOf(id) > phase(g)) return 'later';
  if (id === 'kenneth' && !done(g, 'hans')) return 'hans';
  if (id === 'enrico' && !g.state.shot) return 'shot';
  return '';
}

/** The rooms the player has a reason to go to right now. */
function wanted(g) {
  const rooms = new Set();
  if (!g.state.finished && !g.state.memo[stage(g)]) rooms.add('office');
  for (const id of pending(g)) if (!blocked(g, id)) rooms.add(ROOM_OF[id]);
  return rooms;
}

/** Progress saved by a visit that ended between two scenes: bring the stage up to date. */
function reconcile(g) {
  const s = g.state;
  while (s.phase < 3 && PHASES[s.phase - 1].reports.every((id) => s.done.includes(id))) s.phase += 1;
  if (s.finished) s.phase = 4;
}

// ------------------------------------------------------------------- scenery ----
let pinned = 0;

function pins(g) {
  if (g.state.done.length === pinned) return;
  pinned = g.state.done.length;
  g.repaint('officeBoard', pinned ? boardWithPins(g.state.done) : PAINTERS.officeBoard);
}

/** Show the facility as the current stage has it. */
function dress(g) {
  const s = g.state;
  const info = s.finished ? { label: TOAST.homeCard.heading, title: TOAST.homeCard.title } : PHASES[stage(g) - 1];
  UI.setHeader({ chapter: info.label, title: info.title, hintLabel: TEXT.hintLabel });
  // a note waits in the tray until it has been read
  const papers = g.world.groups.trayPapers;
  if (papers) papers.visible = !s.finished && !s.memo[stage(g)];
  pins(g);
  g.updateBars();
  g.placeMarkers();
  g.invalidate();
}

/** The conversation box, as something to wait for. */
const say = (g, lines, label) => new Promise((resolve) => {
  if (!lines?.length) { resolve(); return; }
  talk(lines, { names: NAMES, frame: (px) => g.frame(px), label, onDone: resolve });
});

// ------------------------------------------------------------------- walking ----
const WEST = new Set(['office', 'theory']); // rooms whose door opens near the west end of the hall
const ENTRY = {
  office: ['wHallOffice', 'wOfficeIn', 'home'],
  theory: ['wHallTheory', 'theory'],
  lab: ['wHallLab', 'lab'],
  shop: ['wHallShop', 'shop'],
};
const enter = (g, room) => g.walk(ENTRY[room]);
const leave = (g, room) => g.cut(WEST.has(room) ? 'hall' : 'hallEast');

async function goOut(g) {
  if (phase(g) < 3) { UI.toast(TOAST.exitNo, 3200); return; }
  if (!done(g, 'hans')) { UI.toast(TOAST.exitEarly, 3400); return; }
  await g.walk(['wHallExit']);
  await g.cut('hut', { sound: 'door', hold: 600 });
  UI.toast(TOAST.hutArrive, 4200);
}

// ------------------------------------------------------------------- the story beats ----
/** Meet a person: their introduction the first time, then the puzzle they brought. */
async function meet(g, id) {
  const why = blocked(g, id);
  if (why === 'done') { UI.toast(PEOPLE[id].done, 3200); return; }
  if (why) { UI.toast(TOAST[why], 3600); return; }
  const sheet = () => PUZZLE[id]({ onSolved: (extra) => solved(g, id, extra), onClose: g.invalidate });
  const open = () => (AS_IS[id] ? offerAsIs(() => signedAsIs(g, id), sheet) : sheet());
  if (g.state.talked[id]) { open(); return; }
  g.play('tap');
  await say(g, PEOPLE[id].intro, PERSON_LABEL[id]);
  g.state.talked = { ...g.state.talked, [id]: true };
  g.save();
  open();
}

/** A report signed without checking: it comes back, and the desk remembers. */
async function signedAsIs(g, id) {
  g.state.returned = { ...(g.state.returned ?? {}), [id]: (g.state.returned?.[id] ?? 0) + 1 };
  g.save();
  await g.sleep(300);
  await say(g, AS_IS[id], PERSON_LABEL[id]);
  g.invalidate();
  g.placeMarkers();
}

/** A report has been approved. */
async function solved(g, id, extra) {
  if (done(g, id)) return;
  g.state.done = [...g.state.done, id];
  g.save();
  g.play('chime');
  g.refreshProgress();
  const bar = document.getElementById('progress');
  bar.classList.remove('earned');
  void bar.offsetWidth;
  bar.classList.add('earned');
  pins(g);
  await g.sleep(450);
  await say(g, PEOPLE[id].after, PERSON_LABEL[id]);
  if (id === 'kenneth') await shot(g, extra);
  g.invalidate();
  g.placeMarkers();
  if (!PHASES[phase(g) - 1].reports.every((r) => done(g, r))) return;
  if (phase(g) < 3) await nextStage(g);
  else await finale(g);
}

/** Time passes: back at the desk with a new note and a new title. */
async function nextStage(g) {
  g.state.phase += 1;
  g.save();
  const swap = g.sleep(380).then(() => dress(g)); // behind the dark
  await g.cut('home', { sound: 'page', hold: 700 });
  await swap;
  const info = PHASES[phase(g) - 1];
  UI.chapterCard({ ...TEXT.card, heading: info.label, title: info.title }, {
    onClose: () => { UI.toast(TOAST.newMemo, 3600); g.invalidate(); },
  });
}

/** The time is set; the countdown; the light. */
async function shot(g, when = '05:30') {
  await say(g, SHOT.decided, PERSON_LABEL.kenneth);
  await g.go('hut');
  g.repaint('timeBoard', bunkerClock({ figures: when.replace(':', ' : ') }));
  await g.sleep(900);
  const number = UI.el('b', { class: 'count' }, '5');
  UI.openSheet('countdown', [UI.el('p', { class: 'small' }, TOAST.countdown), number], { dismissable: false, rootClass: 'clear mid', label: TOAST.countdown });
  for (let n = 5; n >= 1; n--) {
    number.textContent = String(n);
    g.repaint('timeBoard', bunkerClock({ label: TOAST.countdown, figures: `0${n}`, lit: n <= 2 }));
    g.play('beep');
    await g.sleep(900);
  }
  number.textContent = '0';
  UI.closeSheet();
  g.play('boom');
  await g.flash();
  g.repaint('timeBoard', bunkerClock({ label: '점화', figures: '05:29' }));
  await say(g, SHOT.after, PERSON_LABEL.kenneth);
  g.state.shot = true;
  g.save();
}

/** The stamped report, the quiet after it, and the way home. */
async function finale(g) {
  const back = Object.values(g.state.returned ?? {}).reduce((a, b) => a + b, 0);
  const report = { ...FINALE, rows: [...FINALE.rows, ['되돌아온 보고서', back ? `${back}건` : '없음']] };
  await new Promise((resolve) => openReport(report, { onApprove: resolve }));
  await say(g, FINALE.lines);
  g.state.phase = 4;
  g.state.finished = true;
  g.save();
  await new Promise((resolve) => UI.chapterCard({
    kicker: TEXT.card.kicker, heading: TOAST.homeCard.heading, title: TOAST.homeCard.title, ok: FINALE.go,
  }, { onClose: resolve }));
  await g.cut('homeEnd', { sound: 'page', hold: 800 });
  dress(g);
  UI.toast(HOME.arrive, 4400);
}

// ------------------------------------------------------------------- the things ----
const door = (room, title) => ({
  title,
  from: ['hall', 'hallEast'],
  seen: (g) => !wanted(g).has(room),
  act: (g) => enter(g, room),
});
const exit = (room) => ({
  title: '복도로',
  from: [room === 'office' ? 'home' : room],
  act: (g) => leave(g, room),
});
const person = (id) => ({
  from: [ROOM_OF[id]],
  seen: (g) => Boolean(blocked(g, id)),
  action: (g) => (blocked(g, id) ? null : g.state.talked[id] ? TEXT.actions.again : TEXT.actions.talk),
  caption: (g) => (done(g, id) ? PEOPLE[id].done : TEXT.looks[id]),
  act: (g) => meet(g, id),
});
const note = (text) => ({ act: () => UI.toast(typeof text === 'function' ? text() : text, 3600) });

const things = {
  // ---- the office
  tray: {
    title: '서류함',
    from: ['home'],
    seen: (g) => g.state.finished || Boolean(g.state.memo[stage(g)]),
    act: (g) => {
      if (g.state.finished) { UI.toast(TOAST.trayEmpty, 3200); return; }
      const p = stage(g), first = !g.state.memo[p];
      openMemo(MEMO[p], {
        onClose: () => {
          g.invalidate();
          if (!first) return;
          g.state.memo = { ...g.state.memo, [p]: true };
          g.save();
          dress(g);
          UI.toast(NEXT.office[p], 4600);
        },
      });
    },
  },
  phone: {
    title: '전화',
    from: ['home'],
    seen: (g) => g.state.finished || Boolean(g.state.phone[stage(g)]),
    act: async (g) => {
      const p = stage(g);
      if (g.state.finished || g.state.phone[p]) { UI.toast(TOAST.phoneDone, 2800); return; }
      g.state.phone = { ...g.state.phone, [p]: true };
      g.save();
      await say(g, PHONE[p], '전화');
      g.placeMarkers();
    },
  },
  officeBoard: { act: (g) => UI.toast(`${BOARD.officeBoard} ${TOAST.board(g.state.done.length)}`, 3800) },
  map: note(BOARD.map),
  exitOffice: exit('office'),

  // ---- the hall
  bulletin: note(BOARD.bulletin),
  doorTheory: door('theory', '이론부'),
  doorLab: door('lab', '측정실'),
  doorOffice: door('office', '사무실'),
  doorShop: door('shop', '공작소'),
  doorExit: {
    title: '정문 밖',
    from: (g) => (phase(g) >= 3 && !g.state.finished ? ['hall', 'hallEast'] : []),
    seen: (g) => !done(g, 'hans'),
    act: (g) => goOut(g),
  },

  // ---- the rooms
  hans: person('hans'),
  john: person('john'),
  richard: person('richard'),
  exitTheory: exit('theory'),
  labChart: note(BOARD.labChart),
  emilio: person('emilio'),
  exitLab: exit('lab'),
  george: person('george'),
  luis: person('luis'),
  exitShop: exit('shop'),
  slit: note(BOARD.slit),
  timeBoard: note(BOARD.timeBoard),
  kenneth: person('kenneth'),
  enrico: person('enrico'),

  // ---- home, the night of the sixth of August
  radioHome: {
    title: '라디오',
    from: ['homeEnd'],
    seen: (g) => Boolean(g.state.radio),
    act: async (g) => {
      g.state.radio = true;
      g.save();
      await say(g, HOME.radio, '라디오');
      g.placeMarkers();
    },
  },
  phoneHome: {
    title: '전화',
    from: ['homeEnd'],
    seen: (g) => Boolean(g.state.homePhone),
    act: async (g) => {
      g.state.homePhone = true;
      g.save();
      await say(g, HOME.phone, '전화');
      g.placeMarkers();
    },
  },
  homeFrame: { title: '액자', from: ['homeEnd'], act: () => UI.toast(HOME.frame, 4200) },
  package: {
    title: '소포',
    from: ['homeEnd'],
    seen: (g) => Boolean(g.state.opened),
    act: async (g) => {
      if (!g.state.radio) { UI.toast(TOAST.packageFirst, 3200); return; }
      await say(g, HOME.packageOpen, '소포');
      g.state.opened = true;
      g.save();
      g.placeMarkers();
      UI.done({ title: HOME.label, body: HOME.after, stay: '둘러보기', again: '처음부터' }, {
        onAgain: g.restart,
        extra: UI.button(HOME.open, 'quiet record', () => { UI.closeSheet(); g.openRecord(); }),
      });
    },
  },
};

// ------------------------------------------------------------------- hints ----
function hintsFor(g) {
  if (g.state.finished) return FLOW.home;
  if (!g.state.memo[stage(g)]) return FLOW.memo;
  const open = pending(g).filter((id) => !blocked(g, id));
  const target = open[0];
  if (!target) return FLOW.memo;
  const room = ROOM_OF[target];
  return room === 'hut'
    ? FLOW.out(PERSON_LABEL[target])
    : FLOW.go(open.map((id) => PERSON_LABEL[id]).join(', '), ROOM_NAME[room]);
}

// ------------------------------------------------------------------- people glance at you ----
const VIEW_ROOM = { home: 'office', theory: 'theory', lab: 'lab', shop: 'shop', hut: 'hut', homeEnd: 'home' };
const heads = {};

/** Everyone in the room you are standing in turns their head a little toward you. */
function glance(t, g) {
  const cam = g.camera.position;
  const here = VIEW_ROOM[g.view] ?? ROOM_OF[g.view] ?? 'hall';
  let moved = false;
  for (const id of REPORTS) {
    const group = g.world.groups[`${id}Head`];
    if (!group) continue;
    const spot = PLACES[id];
    const dx = cam.x - spot.pos[0], dz = cam.z - spot.pos[2];
    let target = 0;
    if (spot.room === here && Math.hypot(dx, dz) < 8) {
      const a = Math.atan2(dx, dz) - spot.ry;
      target = Math.max(-0.75, Math.min(0.75, Math.atan2(Math.sin(a), Math.cos(a))));
    }
    const now = heads[id] ?? 0;
    const next = Math.abs(target - now) < 0.004 ? target : now + (target - now) * 0.2;
    if (next !== now) {
      group.rotation.y = next;
      heads[id] = next;
      moved = true;
    }
  }
  return moved;
}

// ------------------------------------------------------------------- the part ----
const blank = () => ({
  phase: 1,
  done: [],
  talked: {},
  memo: {},
  phone: {},
  shot: false,
  finished: false,
  radio: false,
  homePhone: false,
  opened: false,
  hintLv: {},
});

export const PART = {
  saveKey: 'nameless.p2.v1',
  text: TEXT,
  record: RECORD,
  painters: PAINTERS,
  things,
  background: '#8a9aaa',
  textures: ['lino', 'concrete'],
  cameraLimits: [[-1, 0.3, -1], [26, 3.1, 14.5]],
  progress: {
    points: [[6, 20], [20, 8], [34, 17], [48, 6], [62, 19], [76, 11], [90, 22], [104, 9]],
    count: (state) => state.done.length,
    label: TEXT.progress,
  },
  blank,
  valid: (saved) => Array.isArray(saved.done) && saved.phase >= 1 && saved.phase <= 4,
  ambient: { hz: 12, step: glance },
  resumeTip(g) {
    if (g.state.finished) {
      g.cut('homeEnd');
      return HOME.arrive;
    }
    // a visit that ended between the last report and the stamped one: pick up at the stamp
    if (phase(g) === 3 && PHASES[2].reports.every((id) => done(g, id))) finale(g);
    return TEXT.resumeTip;
  },
  hints: (g) => {
    const key = String(phase(g));
    return {
      list: hintsFor(g),
      level: g.state.hintLv[key] || 0,
      onMore: (k) => { g.state.hintLv = { ...g.state.hintLv, [key]: k }; g.save(); },
    };
  },
  setup(g) {
    document.body.classList.add('cold');
    reconcile(g);
    dress(g);
    // for the test player (tools/play2.py) only: ?debug=1 lets it settle a report without working the puzzle by hand
    if (new URLSearchParams(location.search).has('debug')) {
      window.__p2 = { solved: (id, extra) => { solved(g, id, extra); }, // no promise back: the test taps through the talk meanwhile
       open: (id) => { PUZZLE[id]({ onSolved: () => {}, onClose: g.invalidate }); },
       blocked: (id) => blocked(g, id), wanted: () => [...wanted(g)], stage: () => stage(g), state: () => g.state };
    }
  },
  restart(g) {
    pinned = -1; // force the board to be redrawn
    for (const id of Object.keys(heads)) {
      delete heads[id];
      const group = g.world.groups[`${id}Head`];
      if (group) group.rotation.y = 0;
    }
    g.repaint('timeBoard', PAINTERS.timeBoard);
    dress(g);
  },
};
