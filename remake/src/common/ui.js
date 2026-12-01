// HTML on top of the 3D view that every part shares: bars, bottom sheets, intro,
// hints, reward, menu. Words come from the part.

const $ = (id) => document.getElementById(id);

export function el(tag, attrs = {}, ...children) {
  const node = tag === 'svg' || tag === 'path' || tag === 'circle'
    ? document.createElementNS('http://www.w3.org/2000/svg', tag)
    : document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child != null && child !== false) node.append(child);
  }
  return node;
}

export const button = (label, cls, onclick, extra = {}) => el('button', { type: 'button', class: cls, onclick, ...extra }, label);

const STAR4 = 'M12 0c1.3 7.2 4.8 10.7 12 12-7.2 1.3-10.7 4.8-12 12-1.3-7.2-4.8-10.7-12-12C7.2 10.7 10.7 7.2 12 0z';
export const spark = () => el('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, el('path', { d: STAR4 }));

// ---------------------------------------------------------------- bars ----
export function setHeader({ chapter, title, hintLabel }) {
  $('chapter-no').textContent = chapter;
  $('chapter-title').textContent = title;
  $('hint-label').textContent = hintLabel;
}

/** The pieces found so far, drawn as stars of a constellation. */
export function setProgress(count, { points, label }) {
  const holder = $('progress');
  holder.setAttribute('aria-label', label(count));
  const svg = el('svg', { viewBox: '0 0 110 28' });
  for (let i = 1; i < count; i++) {
    const [a, b] = [points[i - 1], points[i]];
    svg.append(el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, class: 'link' }));
  }
  points.forEach(([x, y], i) => {
    svg.append(i < count
      ? el('path', { d: STAR4, class: 'lit', transform: `translate(${x - 6} ${y - 6}) scale(0.5)` })
      : el('circle', { cx: x, cy: y, r: 2.2, class: 'dim' }));
  });
  holder.replaceChildren(svg);
}

export function setPlace({ title, back, action, onAction, caption }) {
  $('back').hidden = !back;
  $('back-label').textContent = back || '';
  const act = $('action');
  act.hidden = !action;
  act.textContent = action || '';
  act.onclick = onAction || null;
  const cap = $('caption');
  cap.textContent = caption || '';
  cap.classList.toggle('show', Boolean(caption));
  $('place').textContent = title || '';
}

let toastTimer = 0;
export function hideToast() {
  clearTimeout(toastTimer);
  $('toast').classList.remove('show');
}

export function toast(text, ms = 2600) {
  const node = $('toast');
  node.textContent = text;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), ms);
}

// -------------------------------------------------------------- sheets ----
let current = null;
let opened = () => {};

/** Called whenever a sheet the player can dismiss appears. */
export const onSheetOpen = (fn) => { opened = fn; };
export const sheetDismissable = () => Boolean(current?.dismissable);
export const sheetOpen = () => Boolean(current);

export function closeSheet() {
  if (!current) return;
  const { root, onClose, restore } = current;
  current = null;
  root.classList.remove('open');
  root.style.pointerEvents = 'none'; // while it fades out, taps belong to the room again
  document.body.classList.remove('sheet-open');
  setTimeout(() => root.remove(), 220);
  restore?.focus?.({ preventScroll: true });
  onClose?.();
}

/** Show any element on top of the room; one at a time. */
export function openOverlay(root, { onClose, dismissable = true, focus } = {}) {
  if (current) closeSheet();
  hideToast();
  const restore = document.activeElement;
  document.body.append(root);
  current = { root, onClose, restore, dismissable };
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => root.classList.add('open'));
  (focus || root).focus?.({ preventScroll: true });
  if (dismissable) opened();
}

export function openSheet(kind, children, { onClose, dismissable = true, label, rootClass = '' } = {}) {
  const panel = el('div', { class: `panel ${kind}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': label || '', tabindex: '-1' }, children);
  if (dismissable) panel.prepend(button('×', 'close', closeSheet, { 'aria-label': '닫기' }));
  const root = el('div', { class: `sheet ${rootClass}`.trim() }, panel);
  // only a press that starts and ends on the dimmed backdrop closes the sheet
  let fromBackdrop = false;
  root.addEventListener('pointerdown', (e) => { fromBackdrop = e.target === root; });
  root.addEventListener('click', (e) => { if (dismissable && fromBackdrop && e.target === root) closeSheet(); });
  openOverlay(root, { onClose, dismissable, focus: panel });
  return panel;
}

export function intro({ text, canResume, onStart, onResume }) {
  openSheet('intro', [
    el('p', { class: 'kicker' }, text.series),
    el('h1', {}, text.title),
    el('p', { class: 'lead' }, text.lead),
    el('p', { class: 'will' }, text.will),
    el('p', { class: 'help' }, text.help),
    el('div', { class: 'row' },
      canResume ? button(text.resume, 'primary', () => { closeSheet(); onResume(); }) : null,
      button(canResume ? text.restart : text.start, canResume ? 'quiet' : 'primary', () => { closeSheet(); onStart(); })),
  ], { dismissable: false, label: text.title });
}

export function hints({ title, list: lines, level, onMore, moreLabel, endText }) {
  const list = el('ol', {});
  const more = button(moreLabel, 'primary', () => {
    shown += 1;
    onMore(shown);
    render();
  });
  const end = el('p', { class: 'sub' }, endText);
  let shown = Math.max(1, level);
  const render = () => {
    list.replaceChildren(...lines.slice(0, shown).map((h) => el('li', {}, h)));
    more.hidden = shown >= lines.length;
    end.hidden = !more.hidden;
  };
  render();
  onMore(shown);
  openSheet('teacher', [el('h2', {}, title), list, more, end], { label: title });
}

export function reward({ title, body, letter, ok }, onOk) {
  openSheet('reward', [
    el('div', { class: 'token', 'aria-hidden': 'true' }, spark(), el('b', {}, letter)),
    el('h2', {}, title),
    ...body.map((p, i) => el('p', { class: i === 1 ? 'will' : '' }, p)),
    button(ok, 'primary', () => { closeSheet(); onOk(); }),
  ], { dismissable: false, label: title });
}

/** The end of a fragment: on to the next one if there is one, or stay and look around. */
export function done({ title, body, next, stay, again }, { onNext, onAgain, extra = null }) {
  openSheet('intro', [
    el('h2', {}, title),
    el('p', {}, body),
    next ? button(next, 'primary onward', () => { closeSheet(); onNext(); }) : null,
    extra,
    el('div', { class: 'row' },
      button(stay, next ? 'quiet' : 'primary', closeSheet),
      again ? button(again, 'quiet', () => { closeSheet(); onAgain(); }) : null),
  ], { label: title });
}

/** The title card between two fragments. */
export function chapterCard({ kicker, heading, title, ok }, { onClose } = {}) {
  openSheet('chaptercard', [
    el('p', { class: 'kicker' }, kicker),
    el('p', { class: 'heading' }, heading),
    el('h2', {}, title),
    button(ok, 'primary', closeSheet),
  ], { dismissable: false, label: `${heading} ${title}`, onClose });
}

/** A button that asks for a second press before it does something drastic. */
export function twoStep(label, warning, action, cls = 'quiet') {
  let armed = false;
  const node = button(label, cls, () => {
    if (!armed) {
      armed = true;
      node.textContent = warning;
      return;
    }
    action();
  });
  return node;
}

export function menu({ help, sound, onSound, onRestart, stats, onMeasure, extra = [] }) {
  const toggle = button(sound ? '소리 켜짐' : '소리 꺼짐', 'quiet', () => {
    sound = !sound;
    toggle.textContent = sound ? '소리 켜짐' : '소리 꺼짐';
    onSound(sound);
  });
  openSheet('menu', [
    el('h2', {}, '차림표'),
    el('p', { class: 'help' }, help),
    el('div', { class: 'column' },
      toggle,
      button('이 휴대폰에서 성능 재 보기', 'quiet', () => { closeSheet(); onMeasure(); }),
      extra,
      twoStep('처음부터', '한 번 더 누르면 지워져요', () => { closeSheet(); onRestart(); })),
    stats ? el('p', { class: 'stats' }, stats) : null,
  ], { label: '차림표' });
}

export function loading(message, failed = false) {
  const node = $('loading');
  if (message === null) {
    node.classList.add('gone');
    setTimeout(() => node.remove(), 500);
    return;
  }
  node.querySelector('p').textContent = message;
  node.classList.toggle('failed', failed);
}
