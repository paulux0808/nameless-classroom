// Part 2: the project. A facility with rooms to walk between and eight reports to judge.
import { TEXT } from './story.js';
import { PAINTERS } from './art.js';

const blank = () => ({ phase: 1, done: [], hintLv: {} });

export const PART = {
  saveKey: 'nameless.p2.v1',
  text: TEXT,
  record: null,
  painters: PAINTERS,
  things: {},
  background: '#b9cfe2',
  cameraLimits: [[-1, 0.3, -1], [26, 3.1, 14.5]],
  progress: {
    points: [[6, 20], [20, 8], [34, 17], [48, 6], [62, 19], [76, 11], [90, 22], [104, 9]],
    count: (state) => state.done.length,
    label: TEXT.progress,
  },
  blank,
  valid: (saved) => Array.isArray(saved.done),
  hints: (g) => ({ list: ['아직 준비 중이에요.'], level: 0, onMore: () => {} }),
  setup() {},
  restart() {},
};
