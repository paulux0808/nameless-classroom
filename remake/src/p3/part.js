// Part 3: the letters. A president's study and a short street of doors to walk along, five letters to read and try for
// yourself, four people to hear out, and one envelope that was never opened. Winter 1828-29, then the road north.
import * as UI from '../common/ui.js';
import { talk } from '../common/talk.js';
import {
  TEXT, NAMES, PHASES, PUZZLES, ROOM_OF, ROOM_NAME, PERSON_LABEL, LETTERS, PAPERS, JOURNEY, FINALE, PEOPLE, SOLO, BOARD, TOAST, FLOW,
} from './story.js';
import { PAINTERS, almanacPainter } from './art.js';
import { PLACES } from './places.js';
import { RECORD } from './record.js';
import { openBooks } from './widgets/books.js';
import { openPiles } from './widgets/piles.js';
import { openWaves } from './widgets/waves.js';
import { openCompass } from './widgets/compass.js';
import { openRoots } from './widgets/roots.js';
import { openLetters, openPaper } from './widgets/letter.js';
import { openPetition } from './widgets/petition.js';
import { openAppointment } from './widgets/appointment.js';
import { openJourney } from './widgets/journey.js';

/** What each person puts on the table (the books are the president's own). */
const PUZZLE = { books: openBooks, dirichlet: openPiles, encke: openWaves, steiner: openCompass, crelle: openRoots };
const SOLVERS = ['dirichlet', 'encke', 'steiner', 'crelle'];
const phaseOf = (id) => PUZZLES.indexOf(id) + 1;

// The camera views of each room and the street place in front of its house (the scene keeps the same table).
const ROW = ['lecture', 'obs', 'study', 'drawing', 'press'];
const HUB = { lecture: 'lecture', obs: 'obs', study: 'home', drawing: 'drawing', press: 'press', cottage: 'cottage' };
const STREET_OF = Object.fromEntries(ROW.map((room) => [room, `st_${room}`]));

/** The views to walk through from the street in front of one house to the way into another: along the roadway. */
function route(from, to) {
  const i = ROW.indexOf(from), j = ROW.indexOf(to);
  const lanes = [];
  if (i !== j) for (let k = i; k !== j; k += j > i ? 1 : -1) lanes.push(`lane${j > i ? 'E' : 'W'}_${ROW[k]}`);
  return [...lanes, `o_${to}`, `d_${to}`, HUB[to]];
}

/** The day on the almanac, by stage. */
const DAYS = [[1828, 11, 19], [1829, 0, 7], [1829, 0, 28], [1829, 1, 19], [1829, 2, 12], [1829, 3, 2], [1829, 3, 16]];

// ------------------------------------------------------------------- state ----
const done = (g, id) => g.state.done.includes(id);
const stage = (g) => g.state.stage;
const current = (g) => (stage(g) <= PUZZLES.length ? PUZZLES[stage(g) - 1] : null);

/** Why a person cannot be dealt with just now ('' when they can). */
function blocked(g, id) {
  if (!SOLVERS.includes(id)) return '';
  if (done(g, id)) return 'done';
  if (phaseOf(id) > stage(g)) return 'early';
  if (!g.state.read[phaseOf(id)]) return 'unread';
  return '';
}

/** The rooms the player has a reason to go to right now. */
function wanted(g) {
  const rooms = new Set();
  const st = stage(g);
  if (st >= 7) return rooms;
  // the letters, the books and the envelope are all in the study
  if (st >= 6 || !g.state.read[st] || st === 1) rooms.add('study');
  const id = current(g);
  if (id && g.state.read[st] && SOLVERS.includes(id)) { rooms.clear(); rooms.add(ROOM_OF[id]); }
  return rooms;
}

/** Progress saved by a visit that ended between two scenes: bring the stage up to date. */
function reconcile(g) {
  const s = g.state;
  while (s.stage <= PUZZLES.length && s.done.includes(PUZZLES[s.stage - 1])) s.stage += 1;
  if (s.arrived && s.stage < 7) s.stage = 7;
}

// ------------------------------------------------------------------- scenery ----
/** Show the study as the current stage has it. */
function dress(g) {
  const s = g.state;
  const info = PHASES[stage(g) - 1];
  UI.setHeader({ chapter: info.label, title: info.title, hintLabel: TEXT.hintLabel });
  const groups = g.world.groups;
  // a new letter waits in the tray until it has been read
  if (groups.trayLetters) groups.trayLetters.visible = stage(g) <= 5 && !s.read[stage(g)];
  // the envelope is on the desk until it is opened; the blank appointment lies there from then until it is sealed
  if (groups.petition) groups.petition.visible = !s.opened;
  if (groups.appointment) groups.appointment.visible = s.opened && !s.named;
  if (groups.papersFroland) groups.papersFroland.visible = !s.laid;
  g.repaint('almanac', almanacPainter(new Date(...DAYS[stage(g) - 1])));
  g.updateBars();
  g.placeMarkers();
  g.invalidate();
}

/** The conversation box, as something to wait for. */
const say = (g, lines, label) => new Promise((resolve) => {
  if (!lines?.length) { resolve(); return; }
  talk(lines, { names: NAMES, frame: (px) => g.frame(px), label, onDone: resolve });
});
const card = (heading, title, ok) => new Promise((resolve) => UI.chapterCard({ kicker: TEXT.card.kicker, heading, title, ok }, { onClose: resolve }));

// ------------------------------------------------------------------- walking ----
const leave = (g, room) => { g.play('wind'); return g.walk([`x1_${room}`, `x2_${room}`, STREET_OF[room]]); };
/** The house whose street view the camera is in (null elsewhere). */
const streetOf = (g) => (String(g.view).startsWith('st_') ? String(g.view).slice(3) : null);
/** From wherever the player stands in the street: along the roadway and in through the door. */
function goTo(g, room) {
  g.play('door');
  return g.walk(route(streetOf(g) ?? room, room));
}

/** The finger-post: where to, along the street. */
function openPlaces(g) {
  const here = streetOf(g), want = wanted(g);
  const rows = ROW.map((room) => {
    const mark = room === here ? TEXT.places.here : want.has(room) ? TEXT.places.wanted : null;
    return UI.button([UI.el('span', {}, ROOM_NAME[room]), mark ? UI.el('em', {}, mark) : null], `quiet place${want.has(room) ? ' wanted' : ''}`, () => { UI.closeSheet(); goTo(g, room); }, room === here ? { disabled: true } : {});
  });
  UI.openSheet('places', [UI.el('h2', {}, TEXT.places.title), UI.el('p', { class: 'sub' }, TEXT.places.sub), UI.el('div', { class: 'column' }, rows)], { label: TEXT.places.title });
}

// ------------------------------------------------------------------- the story beats ----
/** Meet a person: what they say first, then the puzzle they brought. */
async function meet(g, id) {
  const why = blocked(g, id);
  if (why === 'done') { UI.toast(TOAST.done(PERSON_LABEL[id]), 3200); return; }
  if (why) { g.play('tap'); await say(g, PEOPLE[id].early, PERSON_LABEL[id]); return; }
  const open = () => PUZZLE[id]({ onSolved: () => solved(g, id), onClose: g.invalidate });
  if (g.state.talked[id]) { open(); return; }
  g.play('tap');
  await say(g, PEOPLE[id].intro, PERSON_LABEL[id]);
  g.state.talked = { ...g.state.talked, [id]: true };
  g.save();
  open();
}

/** The apprentice at the press: a little local colour, and different things to say once the scale is on the table. */
async function chat(g) {
  g.play('tap');
  const lines = PEOPLE.lehrling.talk[stage(g) >= 5 ? 5 : 1];
  await say(g, lines, PERSON_LABEL.lehrling);
}

/** A puzzle is settled. */
async function solved(g, id) {
  if (done(g, id)) return;
  g.state.done = [...g.state.done, id];
  g.save();
  g.play('chime');
  g.refreshProgress();
  const bar = document.getElementById('progress');
  bar.classList.remove('earned');
  void bar.offsetWidth;
  bar.classList.add('earned');
  await g.sleep(450);
  await say(g, id === 'books' ? SOLO.books.after : PEOPLE[id].after, id === 'books' ? '' : PERSON_LABEL[id]);
  g.invalidate();
  g.placeMarkers();
  await nextStage(g);
}

/** Days pass: back at the desk with a new letter (or, after the fifth, an envelope that has waited long enough). */
async function nextStage(g) {
  g.state.stage += 1;
  g.save();
  const swap = g.sleep(380).then(() => dress(g)); // behind the dark
  await g.cut('home', { sound: 'page', hold: 700 });
  await swap;
  const info = PHASES[stage(g) - 1];
  UI.chapterCard({ ...TEXT.card, heading: info.label, title: info.title }, {
    onClose: () => { UI.toast(stage(g) === 6 ? TOAST.envelope : TOAST.next, 3800); g.invalidate(); },
  });
}

/** The envelope: the president makes up his mind, the paper knife, then the cover with the name on it. */
async function envelope(g) {
  const s = g.state;
  if (stage(g) < 6) { openPaper(PAPERS.waiting, { onClose: g.invalidate }); return; }
  if (s.opened) { openPaper(PAPERS.pamphlet, { onClose: g.invalidate }); return; }
  if (!s.decided) {
    await say(g, PAPERS.decided);
    s.decided = true;
    g.save();
  }
  openPetition({
    onClose: g.invalidate,
    onOpened: async () => {
      s.opened = true;
      g.save();
      dress(g);
      await say(g, PAPERS.named);
      g.placeMarkers();
      UI.toast(TOAST.nameNext, 3800);
    },
  });
}

/** The name and the wax; then the road. */
async function sealed(g) {
  g.state.named = true;
  g.save();
  dress(g);
  await journey(g);
}

async function journey(g) {
  await card('1829년 4월 3일', '북쪽으로', '길을 나선다');
  await new Promise((resolve) => openJourney({ onDone: resolve }));
  g.state.stage = 7;
  g.state.arrived = true;
  g.save();
  await card(JOURNEY.card.heading, JOURNEY.card.title, JOURNEY.card.ok);
  const swap = g.sleep(380).then(() => dress(g));
  await g.cut('cottage', { sound: 'door', hold: 900 });
  await swap;
  UI.toast(FINALE.arrive, 4600);
}

/** She opens the door. */
async function christine(g) {
  if (g.state.told) { UI.toast(TOAST.cottage, 3200); return; }
  g.play('tap');
  await say(g, FINALE.intro, PERSON_LABEL.christine);
  g.state.told = true;
  g.save();
  g.placeMarkers();
  g.invalidate();
}

/** The appointment among his papers, the name said aloud, the end. */
async function lay(g) {
  if (!g.state.told) { UI.toast(TOAST.told, 3200); return; }
  if (g.state.laid) { UI.toast(TOAST.cottage, 3200); return; }
  g.state.laid = true;
  g.state.finished = true;
  g.save();
  dress(g);
  await say(g, FINALE.lay);
  g.placeMarkers();
  UI.done({ title: FINALE.done.title, body: FINALE.done.body, stay: '둘러보기', again: '처음부터' }, {
    onAgain: g.restart,
    extra: UI.button(FINALE.done.open, 'quiet record', () => { UI.closeSheet(); g.openRecord(); }),
  });
}

// ------------------------------------------------------------------- the things ----
const note = (text) => ({ act: () => UI.toast(typeof text === 'function' ? text() : text, 3800) });
const door = (room) => ({
  title: ROOM_NAME[room],
  from: [STREET_OF[room]],
  seen: (g) => !wanted(g).has(room),
  act: (g) => goTo(g, room),
});
const sign = (room) => ({
  title: TEXT.places.title,
  from: [STREET_OF[room]],
  seen: (g) => !wanted(g).size || [...wanted(g)].every((r) => r === room),
  action: () => TEXT.actions.sign,
  caption: () => TEXT.looks.sign,
  act: (g) => openPlaces(g),
});
const exit = (room) => ({
  title: '거리로',
  from: [HUB[room]],
  act: (g) => { g.play('door'); return leave(g, room); },
});
const person = (id) => ({
  from: [HUB[ROOM_OF[id]]],
  seen: (g) => Boolean(blocked(g, id)),
  action: (g) => (blocked(g, id) === 'done' ? null : g.state.talked[id] ? TEXT.actions.again : TEXT.actions.talk),
  caption: (g) => (blocked(g, id) === 'done' ? TOAST.done(PERSON_LABEL[id]) : TEXT.looks[id]),
  act: (g) => meet(g, id),
});

const things = {
  // ---- the study
  tray: {
    title: '서류함',
    from: ['home'],
    seen: (g) => stage(g) > 5 || Boolean(g.state.read[stage(g)]),
    act: (g) => {
      const s = stage(g), first = s <= 5 && !g.state.read[s];
      const shown = [1, 2, 3, 4, 5].filter((n) => n <= s).map((n) => LETTERS[n]);
      openLetters(shown, {
        onClose: () => {
          g.invalidate();
          if (!first) return;
          g.state.read = { ...g.state.read, [s]: true };
          g.save();
          dress(g);
          if (LETTERS[s].next) UI.toast(LETTERS[s].next, 4600);
        },
      });
    },
  },
  books: {
    title: '책',
    from: ['home'],
    when: (g) => !done(g, 'books'),
    seen: (g) => current(g) !== 'books',
    action: (g) => (current(g) === 'books' && g.state.read[1] ? TEXT.actions.books : null),
    act: (g) => {
      if (done(g, 'books')) { UI.toast(TOAST.booksDone, 3200); return; }
      if (!g.state.read[1]) { UI.toast(TOAST.readFirst, 3200); return; }
      PUZZLE.books({ onSolved: () => solved(g, 'books'), onClose: g.invalidate });
    },
  },
  petition: {
    title: '봉투',
    from: ['home'],
    when: (g) => !g.state.opened,
    seen: (g) => stage(g) < 6,
    action: (g) => (stage(g) >= 6 && !g.state.opened ? TEXT.actions.petition : null),
    act: (g) => envelope(g),
  },
  appointment: {
    title: '임명서',
    from: ['home'],
    when: (g) => g.state.opened && !g.state.named,
    seen: () => false,
    action: (g) => (g.state.opened && !g.state.named ? TEXT.actions.appointment : null),
    act: (g) => {
      if (!g.state.opened) { UI.toast(TOAST.appointmentLater, 3200); return; }
      if (g.state.named) { UI.toast(TOAST.appointmentDone, 3200); return; }
      openAppointment({ onSealed: () => sealed(g), onClose: g.invalidate });
    },
  },
  shelves: note(BOARD.shelves),
  map: note(BOARD.map),
  almanac: note(BOARD.almanac),
  stove: note(BOARD.stove),
  snowWindow: note(BOARD.snowWindow),

  // ---- the street
  door_study: door('study'),
  door_lecture: door('lecture'),
  door_obs: door('obs'),
  door_drawing: door('drawing'),
  door_press: door('press'),
  sign_lecture: sign('lecture'),
  sign_obs: sign('obs'),
  sign_study: sign('study'),
  sign_drawing: sign('drawing'),
  sign_press: sign('press'),
  leave_study: exit('study'),
  leave_lecture: exit('lecture'),
  leave_obs: exit('obs'),
  leave_drawing: exit('drawing'),
  leave_press: exit('press'),

  // ---- the rooms
  lectureBoard: note(BOARD.lectureBoard),
  dirichlet: person('dirichlet'),
  transit: note(BOARD.transit),
  refractor: note(BOARD.refractor),
  regulator: note(() => TOAST.clock),
  starChart: note(BOARD.starChart),
  armillary: note(BOARD.armillary),
  globe: note(BOARD.globe),
  encke: person('encke'),
  drafting: note(BOARD.drafting),
  solids: note(BOARD.solids),
  sheet: note(BOARD.sheet),
  steiner: person('steiner'),
  press: note(BOARD.press),
  typeCases: note(BOARD.typeCases),
  proofs: note(BOARD.proofs),
  crelle: person('crelle'),
  lehrling: {
    from: [HUB.press],
    action: () => TEXT.actions.talk,
    caption: () => TEXT.looks.lehrling,
    act: (g) => chat(g),
  },

  // ---- Froland
  papers: {
    title: '종이들',
    from: ['cottage'],
    seen: (g) => !g.state.told || g.state.laid,
    action: (g) => (g.state.told && !g.state.laid ? TEXT.actions.papers : null),
    act: (g) => lay(g),
  },
  christine: {
    from: ['cottage'],
    seen: (g) => g.state.told,
    action: (g) => (g.state.told ? null : TEXT.actions.talk),
    caption: (g) => (g.state.told ? TOAST.cottage : TEXT.looks.christine),
    act: (g) => christine(g),
  },
};

// ------------------------------------------------------------------- hints ----
function hintsFor(g) {
  const s = stage(g);
  if (s >= 7) return FLOW.cottage;
  if (s === 6) return g.state.opened ? FLOW.appointment : FLOW.petition;
  if (!g.state.read[s]) return FLOW.letter;
  const id = current(g);
  if (id === 'books') return FLOW.books;
  return FLOW.go(PERSON_LABEL[id], ROOM_NAME[ROOM_OF[id]]);
}

// ------------------------------------------------------------------- people glance at you ----
const VIEW_ROOM = { home: 'study', lecture: 'lecture', obs: 'obs', drawing: 'drawing', press: 'press', cottage: 'cottage' };
const heads = {};
const FACES = Object.keys(PLACES);

/** Everyone in the room you are standing in turns their head a little toward you. */
function glance(t, g) {
  const cam = g.camera.position;
  const here = VIEW_ROOM[g.view] ?? ROOM_OF[g.view] ?? 'street';
  let moved = false;
  for (const id of FACES) {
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
  stage: 1,
  read: {},
  done: [],
  talked: {},
  decided: false,
  opened: false,
  named: false,
  arrived: false,
  told: false,
  laid: false,
  finished: false,
  hintLv: {},
});

export const PART = {
  saveKey: 'nameless.p3.v1',
  text: TEXT,
  record: RECORD,
  painters: PAINTERS,
  things,
  background: '#9ca4c4',
  textures: ['concrete', 'snow', 'cobble'],
  cameraLimits: [[-20, 0.3, -6], [170, 9, 15]],
  progress: {
    points: [[8, 18], [30, 9], [54, 20], [78, 8], [100, 18]],
    count: (state) => state.done.length,
    label: TEXT.progress,
  },
  blank,
  valid: (saved) => Array.isArray(saved.done) && saved.stage >= 1 && saved.stage <= 7,
  ambient: { hz: 12, step: glance },
  resumeTip(g) {
    if (g.state.stage >= 7) {
      g.cut('cottage');
      return FINALE.arrive;
    }
    // a visit that ended between the sealing and the road: carry on from the road
    if (g.state.named && !g.state.arrived) journey(g);
    return TEXT.resumeTip;
  },
  hints: (g) => {
    const key = String(stage(g));
    return {
      list: hintsFor(g),
      level: g.state.hintLv[key] || 0,
      onMore: (k) => { g.state.hintLv = { ...g.state.hintLv, [key]: k }; g.save(); },
    };
  },
  setup(g) {
    document.body.classList.add('ink');
    reconcile(g);
    dress(g);
    // for the test players (tools/play3.py, tools/shapes3.py) only: ?debug=1 lets them settle a puzzle without working it
    // by hand and open any sheet directly
    if (new URLSearchParams(location.search).has('debug')) {
      window.__p3 = {
        solved: (id) => { solved(g, id); }, // no promise back: the test taps through the talk meanwhile
        open: (id) => { PUZZLE[id]({ onSolved: () => {}, onClose: g.invalidate }); },
        blocked: (id) => blocked(g, id), wanted: () => [...wanted(g)], stage: () => stage(g), state: () => g.state,
        sealed: () => sealed(g),
        letters: () => things.tray.act(g),
        places: () => openPlaces(g),
        petition: () => openPetition({ onOpened: () => {}, onClose: g.invalidate }),
        appointment: () => openAppointment({ onSealed: () => {}, onClose: g.invalidate }),
        journey: () => openJourney({ onDone: () => {} }),
        paper: (key) => openPaper(PAPERS[key], { onClose: g.invalidate }),
        // show the story as it stands at stage n (letters read, puzzles done)
        setStage: (n) => {
          g.state.stage = n;
          g.state.done = PUZZLES.slice(0, Math.min(n - 1, PUZZLES.length));
          g.state.read = Object.fromEntries([1, 2, 3, 4, 5].filter((k) => k < n).map((k) => [k, true]));
          g.save();
          dress(g);
        },
      };
    }
  },
  restart(g) {
    for (const id of Object.keys(heads)) {
      delete heads[id];
      const group = g.world.groups[`${id}Head`];
      if (group) group.rotation.y = 0;
    }
    dress(g);
  },
};
