// Where each of the eight stands (metres, facing in radians), shared by the scene and the game.
export const PLACES = {
  hans: { pos: [2.95, 0, 2.55], ry: 0.25, room: 'theory', name: '한스' },
  john: { pos: [5.3, 0, 1.78], ry: 0.0, room: 'theory', name: '존' },
  richard: { pos: [8.0, 0, 2.55], ry: -0.5, room: 'theory', name: '리처드' },
  emilio: { pos: [13.0, 0, 2.55], ry: 0.0, room: 'lab', name: '에밀리오' },
  george: { pos: [8.9, 0, 12.75], ry: Math.PI, room: 'shop', name: '조지' },
  luis: { pos: [14.2, 0, 12.75], ry: Math.PI, room: 'shop', name: '루이스' },
  kenneth: { pos: [22.9, 0, 1.25], ry: 0.15, room: 'hut', name: '케네스' },
  enrico: { pos: [23.3, 0, 3.95], ry: -Math.PI / 2 + 0.25, room: 'hut', name: '엔리코' },
};
