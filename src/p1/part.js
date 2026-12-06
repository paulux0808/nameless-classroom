// Part 1: the classroom, fragment by fragment. The room's things are the same
// in every chapter; what they do comes from the chapter being played.
import * as UI from '../common/ui.js';
import { TEXT, CH1, SCIENTISTS } from './story.js';
import { RECORD } from './record.js';
import { PAINTERS } from './art.js';
import { eyepiece, cardZoom } from './widgets.js';
import { solved } from './chapters/common.js';
import { one, repaintDials } from './chapters/one.js';
import { two, readNote, FRIENDS } from './chapters/two.js';
import { three, readCoach } from './chapters/three.js';
import { four } from './chapters/four.js';
import { five } from './chapters/five.js';
import { six } from './chapters/six.js';
import { seven } from './chapters/seven.js';
import { eight } from './chapters/eight.js';
import { nine } from './chapters/nine.js';

const CHAPTERS = [one, two, three, four, five, six, seven, eight, nine];
const chapter = (g) => CHAPTERS[g.state.chapter - 1];
const pointer = (name) => (g) => (chapter(g).pointers.includes(name) ? ['home'] : []);
// Every object in the room can be looked at; nothing lights up to say which one matters.
const present = (name) => (g) => (chapter(g)[name] || chapter(g).pointers.includes(name) ? ['home'] : []);
const always = ['home'];

function setClock(g) {
  const now = new Date();
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  const hours = (now.getHours() % 12) + minutes / 60;
  const turn = (group, fraction) => group.quaternion.setFromAxisAngle(group.userData.axisZ, -fraction * Math.PI * 2);
  turn(g.world.groups.handH, hours / 12);
  turn(g.world.groups.handM, minutes / 60);
  g.invalidate();
}

/** Show the room as the current chapter has it. */
function dress(g) {
  g.repaint('screen', PAINTERS.screen); // a chapter that uses the computer repaints it
  chapter(g).enter(g);
  repaintDials(g); // the date stays on the box in later fragments
  g.world.groups.notes.visible = g.state.chapter === 2;
  g.world.groups.clipboard.visible = g.state.chapter === 3;
  g.world.groups.crew.visible = g.state.crewSet || solved(g, 3);
  g.world.groups.balloon.visible = g.world.groups.balloonRing.visible = g.state.chapter === 4;
  g.world.groups.boxStar.visible = !solved(g, 1);
  g.world.groups.priestMap.visible = g.state.chapter === 5;
  g.world.groups.globeStar.visible = false; // it only shows while it is falling
  g.world.groups.editorNote.visible = g.state.chapter === 6;
  g.world.groups.newBook.visible = g.state.chapter >= 6 && g.state.chapter <= 7 && g.state.published;
  g.world.groups.bookStar.visible = g.state.chapter === 6 && g.state.published && !solved(g, 6);
  g.world.groups.airmail.visible = g.world.groups.dictionary.visible = g.state.chapter === 7;
  g.world.groups.dictStar.visible = g.state.chapter === 7 && g.state.dictDone && !solved(g, 7);
  g.world.groups.manual.visible = g.state.chapter === 8;
  const kitOut = g.state.chapter >= 8 && g.state.helped;
  g.world.groups.kit.visible = g.world.groups.kitLid.visible = kitOut;
  g.world.groups.kitStar.visible = kitOut && g.state.chapter === 8 && !solved(g, 8);
  for (const name of ['kit', 'kitLid', 'kitStar']) { // a landing may have left them lifted
    const part = g.world.groups[name];
    part.position.set(...part.userData.pivot);
  }
  g.updateBars();
  g.placeMarkers();
  g.invalidate();
}

/** Turn the notebook to the next fragment. */
function turnPage(g) {
  if (g.state.chapter >= CHAPTERS.length || !solved(g)) return;
  g.state.chapter += 1;
  g.save();
  g.play('page');
  dress(g);
  const { data } = chapter(g);
  g.go('home');
  UI.chapterCard({ ...TEXT.card, heading: data.heading, title: data.title }, {
    onClose: () => { if (data.startTip) UI.toast(data.startTip, 3600); g.invalidate(); },
  });
}

const steps = (g) => ({ turnPage: () => turnPage(g) });

const things = {
  diary: {
    from: ['home'],
    action: () => TEXT.actions.diary,
    act: (g) => { g.play('page'); chapter(g).diary(g, steps(g)); },
  },
  box: {
    from: present('box'),
    action: (g) => chapter(g).box.action(g),
    caption: (g) => chapter(g).box.caption(g),
    act: (g) => chapter(g).box.act?.(g, steps(g)),
  },
  telescope: {
    from: always,
    action: (g) => chapter(g).telescope?.action(g) ?? TEXT.actions.telescope,
    caption: (g) => chapter(g).telescope?.caption(g) ?? TEXT.looks.telescope,
    act: (g) => {
      if (chapter(g).telescope) { chapter(g).telescope.act(g); return; }
      g.play('tap');
      eyepiece({ text: TEXT.scope, onClose: g.invalidate });
    },
  },
  frames: { from: ['home'], flat: true, offset: [0, 0, 0.02], pickIn: (view) => view !== 'frames' },
  board: {
    from: present('board'),
    flat: true,
    offset: [-0.75, 0, 0.02],
    action: (g) => chapter(g).board.action(g),
    caption: (g) => chapter(g).board.caption(g),
    act: (g) => chapter(g).board.act?.(g, steps(g)),
  },
  boat: {
    from: always,
    action: (g) => chapter(g).boat?.action(g) ?? null,
    caption: (g) => chapter(g).boat?.caption(g) ?? TEXT.looks.boat,
    act: (g) => chapter(g).boat?.act(g, steps(g)),
  },
  clipboard: {
    title: '코치 메모',
    from: always,
    when: (g) => g.state.chapter === 3,
    seen: (g) => g.state.coach,
    act: (g) => readCoach(g),
  },
  balloon: {
    title: '풍선',
    from: always,
    when: (g) => g.state.chapter === 4,
    act: (g) => chapter(g).balloon?.act(g),
  },
  priestMap: {
    title: '낯선 지도',
    from: always,
    when: (g) => g.state.chapter === 5,
    seen: (g) => g.state.priest,
    act: (g) => chapter(g).priestMap?.act(g),
  },
  editorNote: {
    title: '편집자의 쪽지',
    from: always,
    when: (g) => g.state.chapter === 6,
    seen: (g) => g.state.editor,
    act: (g) => chapter(g).editorNote?.act(g),
  },
  airmail: {
    title: '통역사의 쪽지',
    from: always,
    when: (g) => g.state.chapter === 7,
    seen: (g) => g.state.memo,
    act: (g) => chapter(g).airmail?.act(g, steps(g)),
  },
  dictionary: {
    title: '한영사전',
    from: always,
    when: (g) => g.state.chapter === 7,
    seen: (g) => g.state.picks.some((k) => k >= 0) || g.state.dictDone,
    act: (g) => chapter(g).dictionary?.act(g, steps(g)),
  },
  manual: {
    title: '기술자의 설명서',
    from: always,
    when: (g) => g.state.chapter === 8,
    seen: (g) => g.state.manual,
    act: (g) => chapter(g).manual?.act(g),
  },
  kit: {
    title: '응급 상자',
    from: always,
    when: (g) => g.state.chapter === 8 && g.state.helped && !solved(g, 8),
    act: (g) => chapter(g).kit?.act(g, steps(g)),
  },
  teacher: {
    from: always,
    offset: [-0.1, 0.03, 0],
    action: (g) => chapter(g).teacher?.action(g) ?? null,
    caption: (g) => chapter(g).teacher?.caption(g) ?? TEXT.looks.teacher,
    act: (g) => chapter(g).teacher?.act(g, steps(g)),
  },
  stars: { from: pointer('stars'), flat: true },
  sweets: { act: () => UI.toast(TEXT.looks.sweets) },
  ...Object.fromEntries(FRIENDS.map((friend) => [`note-${friend.id}`, {
    title: friend.name,
    from: always,
    when: (g) => g.state.chapter === 2,
    seen: (g) => Boolean(g.state.notes[friend.id]),
    act: (g) => readNote(g, friend),
  }])),
  ...Object.fromEntries(SCIENTISTS.map((card) => [`sci-${card.id}`, {
    pickIn: (view) => view === 'frames',
    act: (g) => { g.play('page'); cardZoom(card, { onClose: g.invalidate }); },
  }])),
};

const blank = () => ({
  chapter: 1,
  stars: [],
  hintLv: {},
  read: false,
  opened: false,
  digits: [0, 0, 0, 0, 0, 0, 0, 0],
  notes: {},
  seats: {},
  stamped: false,
  crew: {},
  crewSet: false,
  raced: false,
  coach: false,
  sky: {},
  speeds: {},
  rewound: false,
  priest: false,
  walked: 0,
  editor: false,
  draft: {},
  sent: false,
  word: null,
  published: false,
  memo: false,
  picks: Array(15).fill(-1),
  dictDone: false,
  manual: false,
  helped: false,
  placed: Array(8).fill(0),
});

const digitsOk = (d) => Array.isArray(d) && d.length === 8;

export const PART = {
  saveKey: 'nameless.p1.v2',
  text: TEXT,
  record: RECORD,
  painters: PAINTERS,
  things,
  background: '#cfdfea',
  cameraLimits: [[0.45, 0.6, 0.45], [6.15, 2.75, 5.95]],
  progress: {
    points: [[6, 20], [20, 8], [34, 17], [48, 6], [62, 19], [76, 11], [90, 22], [104, 9]],
    count: (state) => state.stars.length,
    label: TEXT.progress,
  },
  blank,
  valid: (saved) => saved.chapter >= 1 && saved.chapter <= CHAPTERS.length && Array.isArray(saved.stars) && digitsOk(saved.digits),
  /** Progress saved while only the first fragment existed. */
  upgrade() {
    const old = JSON.parse(localStorage.getItem('nameless.p1.v1'));
    if (!old || !digitsOk(old.digits)) return null;
    return { started: old.started, sound: old.sound, read: old.read, opened: old.opened, digits: old.digits, stars: old.collected ? [1] : [] };
  },
  startTip: () => CH1.startTip,
  resumeTip: (g) => (solved(g) ? chapter(g).data.doneTip : TEXT.resumeTip),
  hints: (g) => {
    const n = g.state.chapter;
    return {
      list: chapter(g).data.hints,
      level: g.state.hintLv[n] || 0,
      onMore: (k) => { g.state.hintLv = { ...g.state.hintLv, [n]: k }; g.save(); },
    };
  },
  setup(g) {
    setClock(g);
    setInterval(() => { if (!document.hidden) setClock(g); }, 20000);
    dress(g);
  },
  restart(g) {
    dress(g);
  },
};
