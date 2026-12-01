// Two pieces of paper: the secretary's note in the tray, and the test report that is stamped at the end.
import { el, button, openSheet, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';

/** The secretary's note. */
export function openMemo(memo, { onClose } = {}) {
  play('page');
  openSheet('memo', [
    el('p', { class: 'kicker' }, memo.kicker),
    ...memo.lines.map((line) => el('p', { class: 'para' }, line)),
    el('p', { class: 'sign' }, memo.sign),
    button('알겠습니다', 'primary', closeSheet),
  ], { onClose, label: memo.kicker });
}

/** The report for the director's approval. Calls onApprove once the stamp has landed. */
export function openReport(report, { onApprove }) {
  play('page');
  let stamped = false;
  const stamp = el('div', { class: 'stamp', 'aria-hidden': 'true' }, el('span', {}, '승인'), el('small', {}, 'APPROVED'));
  const approve = button(report.approve, 'primary', () => {
    if (stamped) return;
    stamped = true;
    approve.disabled = true;
    play('stamp');
    stamp.classList.add('down');
    setTimeout(() => { closeSheet(); onApprove(); }, 1500);
  });
  openSheet('report', [
    el('p', { class: 'kicker' }, '뉴멕시코 · 1945년 7월 16일'),
    el('h2', {}, report.title),
    el('dl', {}, report.rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
    stamp,
    approve,
  ], { dismissable: false, label: report.title });
}
