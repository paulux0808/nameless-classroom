// The record that closes every part: who it was about, and which real facts each
// puzzle was built from. Chapters not built yet are listed without their facts.
import { el, openSheet, closeSheet, button } from './ui.js';

export function openRecord(record, { onClose } = {}) {
  const motif = (m) => el('li', { class: m.facts ? '' : 'later' },
    el('h4', {}, m.title),
    m.puzzle ? el('p', { class: 'puzzle' }, m.puzzle) : null,
    m.facts ? m.facts.map((f) => el('p', {}, f)) : null);
  openSheet('record', [
    el('p', { class: 'kicker' }, record.kicker),
    el('h2', {}, record.name),
    el('p', { class: 'sub' }, `${record.latin} · ${record.years}`),
    ...record.about.map((p) => el('p', {}, p)),
    el('h3', {}, '남긴 일'),
    el('ul', { class: 'works' }, record.works.map((w) => el('li', {}, w))),
    el('h3', {}, '조각마다 숨어 있던 사실'),
    record.motifs.some((m) => !m.facts) ? el('p', { class: 'help' }, '흐린 칸은 아직 만들지 않은 조각이에요.') : null,
    el('ol', { class: 'motifs' }, record.motifs.map(motif)),
    button('닫기', 'primary', closeSheet),
  ], { onClose, label: record.name });
}
