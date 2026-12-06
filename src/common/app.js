// Boot, render-on-demand loop and touch input, shared by every part. A part
// supplies the room (scene.bin), its words, its painted pictures and what each
// thing in the room does.
import * as THREE from 'three';
import { loadScene, loadImage, loadFonts } from './assets.js';
import { buildScene } from './scene.js';
import { paintAtlas, paintRegion } from './draw.js';
import { Rig } from './rig.js';
import * as UI from './ui.js';
import { openRecord } from './record.js';
import { setSound, wake, play } from './audio.js';

export async function boot(part) {
  const t0 = performance.now();
  const text = part.text;
  const blank = () => ({ started: false, sound: true, ...part.blank() });

  const loadSave = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(part.saveKey));
      if (saved && part.valid(saved)) return { ...blank(), ...saved };
      const older = part.upgrade?.(); // progress saved by an earlier version
      if (older) return { ...blank(), ...older };
    } catch { /* storage may be unavailable */ }
    return blank();
  };
  let state = loadSave();
  const save = () => {
    try { localStorage.setItem(part.saveKey, JSON.stringify(state)); } catch { /* keep playing */ }
  };

  UI.setHeader({ chapter: text.chapter, title: text.chapterTitle, hintLabel: text.hintLabel });

  const canvas = document.getElementById('stage');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;

  // a part may add its own surface textures (listed by name in part.textures)
  const extraNames = part.textures || [];
  const loaded = await Promise.all([
    loadScene(),
    loadImage('wood.webp'), loadImage('floor.webp'), loadImage('plaster.webp'), loadImage('fabric.webp'),
    loadImage('light.webp'),
    loadFonts(),
    ...extraNames.map((n) => loadImage(`${n}.webp`)),
  ]);
  const [data, wood, floor, plaster, fabric, lightImage] = loaded;
  const extraTextures = Object.fromEntries(extraNames.map((n, i) => [n, loaded[7 + i]]));

  const { manifest } = data;
  // a hub is where pointers are shown for everything around; the first view always is one
  const isHub = (name) => manifest.views[name]?.hub ?? name === 'home';
  const artCanvas = paintAtlas(manifest.art, part.painters);
  const world = buildScene(data, { textures: { wood, floor, plaster, fabric, ...extraTextures }, artCanvas, lightImage });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(part.background); // only ever glimpsed past a window backdrop
  scene.add(world.root);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 64);
  const rig = new Rig(camera, manifest.views, part.cameraLimits);

  // ------------------------------------------------------------ loop ----
  let raf = 0;
  let dirty = true;
  let lastDraw = 0;
  let maxDpr = 2;
  let intervals = [];
  const tweens = new Set();
  let probe = null;

  const draw = () => {
    renderer.toneMappingExposure = rig.exposure;
    renderer.render(scene, camera);
  };

  const invalidate = () => {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(tick);
  };

  function tick(now) {
    raf = 0;
    const flying = rig.flight !== null;
    let busy = rig.update(now);
    if (flying && rig.flight === null) busy = true; // one more frame for the pose the flight ended on, so the stars come back
    for (const tw of [...tweens]) {
      if (tw.start === null) tw.start = now;
      const t = Math.min(1, (now - tw.start) / tw.ms);
      tw.step(t);
      if (t >= 1) { tweens.delete(tw); tw.done?.(); }
      busy = true;
    }
    if (busy) dirty = true;
    // never draw faster than ~60 times a second, even on 120 Hz phones
    if (dirty && now - lastDraw >= 15.5) {
      const gap = now - lastDraw;
      lastDraw = now;
      dirty = false;
      draw();
      placeMarkers();
      if (busy && gap < 200) watchPace(gap);
      if (probe) probe.frames.push(gap);
    }
    if (busy || dirty || tweens.size) raf = requestAnimationFrame(tick);
  }

  /** Drop resolution a step if motion keeps missing the budget. */
  function watchPace(gap) {
    intervals.push(gap);
    if (intervals.length < 40) return;
    const median = [...intervals].sort((a, b) => a - b)[20];
    intervals = [];
    if (median > 24 && maxDpr > 1.25) { maxDpr -= 0.25; resize(); }
  }

  const animate = (ms, step) => new Promise((done) => { tweens.add({ ms, step, done, start: null }); invalidate(); });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(w, h, false);
    rig.resize(w / h, h, insets());
    invalidate();
  }

  // a sheet that covers the foot of the screen (a conversation) asks the view to keep clear of it
  let sheetBottom = 0;

  /** How much of the screen the bars cover, so a view can keep clear of them. */
  function insets() {
    const header = document.getElementById('top').getBoundingClientRect();
    const caption = document.getElementById('caption');
    const footer = (caption.textContent ? caption : document.getElementById('bar')).getBoundingClientRect();
    return { top: Math.max(0, header.bottom - 18), bottom: Math.max(sheetBottom, canvas.clientHeight - footer.top, 0) };
  }

  // ---------------------------------------------------------- things ----
  const hot = Object.entries(part.things).map(([name, thing]) => {
    const spot = manifest.hotspots[name];
    if (!spot) throw new Error(`the room has no hotspot for "${name}"`);
    const box = new THREE.Box3(new THREE.Vector3(...spot.min), new THREE.Vector3(...spot.max));
    const center = box.getCenter(new THREE.Vector3());
    // a pointer sits on top of a thing, or on the middle of something flat on a wall
    const anchor = thing.flat ? center.clone() : new THREE.Vector3(center.x, box.max.y + 0.02, center.z);
    if (thing.offset) anchor.add(new THREE.Vector3(...thing.offset));
    return { name, thing, box, center, anchor };
  });
  const byName = new Map(hot.map((h) => [h.name, h]));
  // `when` says whether a thing is in the room at all; `pickIn` which views may tap it
  const present = (h) => !h.thing.when || h.thing.when(game);
  const pickable = (h) => present(h) && (!h.thing.pickIn || h.thing.pickIn(rig.name, game));
  const pointedFrom = (h) => (typeof h.thing.from === 'function' ? h.thing.from(game) : h.thing.from) || [];

  const layer = document.getElementById('markers');
  const markers = new Map(hot.filter((h) => h.thing.from).map((h) => {
    const title = h.thing.title || manifest.views[h.name].title;
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'marker';
    node.hidden = true;
    node.setAttribute('aria-label', title);
    const label = document.createElement('span');
    label.textContent = title;
    node.append(UI.spark(), label);
    node.addEventListener('click', () => { wake(); choose(h.name); });
    layer.append(node);
    return [h.name, node];
  }));

  const projected = new THREE.Vector3();
  const local = new THREE.Vector3();
  function screenPoint(v) {
    projected.copy(v).project(camera);
    return {
      x: ((projected.x + 1) / 2) * canvas.clientWidth,
      y: ((1 - projected.y) / 2) * canvas.clientHeight,
      front: projected.z < 1,
    };
  }

  function placeMarkers() {
    const show = !rig.flight && !UI.sheetOpen();
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const docked = { left: [], right: [] };
    const under = [];
    for (const [name, node] of markers) {
      const spot = byName.get(name);
      const wanted = show && present(spot) && pointedFrom(spot).includes(rig.name);
      node.classList.remove('edge', 'left', 'right', 'bottom');
      if (!wanted) { node.hidden = true; continue; }
      node.classList.toggle('seen', Boolean(spot.thing.seen?.(game)));
      const { anchor } = spot;
      const p = screenPoint(anchor);
      const inside = p.front && p.x > 24 && p.x < w - 24 && p.y > 70 && p.y < h - 90;
      if (inside) {
        node.hidden = false;
        node.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        continue;
      }
      // off to one side or below the room view: leave a pointer on that edge
      local.copy(anchor).applyMatrix4(camera.matrixWorldInverse);
      const aside = !p.front || p.x <= 24 || p.x >= w - 24;
      const below = !aside && p.y >= h - 90;
      node.hidden = !(isHub(rig.name) && (aside || below));
      if (node.hidden) continue;
      if (below) under.push({ node, x: p.x });
      else docked[local.x < 0 ? 'left' : 'right'].push({ node, y: p.front ? p.y : h / 2 });
    }
    const row = h - 112;
    // the pills along the bottom must not land on a side pointer at the same height
    let free = 8, limit = w - 8;
    for (const [side, list] of Object.entries(docked)) {
      let floor = 118;
      for (const { node, y } of list.sort((m, n) => m.y - n.y)) {
        const at = Math.min(h - 120, Math.max(floor, y));
        floor = at + 46;
        node.classList.add('edge', side);
        node.style.transform = `translate3d(${side === 'left' ? 0 : w}px, ${at.toFixed(1)}px, 0)`;
        if (under.length && Math.abs(at - row) < 44) {
          if (side === 'left') free = Math.max(free, node.offsetWidth + 6);
          else limit = Math.min(limit, w - node.offsetWidth - 6);
        }
      }
    }
    for (const { node, x } of under.sort((m, n) => m.x - n.x)) {
      node.classList.add('edge', 'bottom');
      const half = node.offsetWidth / 2;
      const at = Math.min(limit - half, Math.max(free + half, x));
      free = at + half + 6;
      node.style.transform = `translate3d(${at.toFixed(1)}px, ${row}px, 0)`;
    }
  }

  // ----------------------------------------------------------- views ----
  const captionFor = (name) => {
    const thing = part.things[name];
    return thing?.caption ? thing.caption(game) : text.looks[name] || '';
  };

  function updateBars(name = rig.name) {
    const view = manifest.views[name];
    const parent = view.back || 'home';
    UI.setPlace({
      title: view.title,
      back: isHub(name) ? '' : manifest.views[parent].title,
      action: part.things[name]?.action?.(game) || null,
      onAction: () => { wake(); act(name); },
      caption: isHub(name) ? '' : captionFor(name),
    });
  }

  async function go(name) {
    if (rig.name === name) return;
    play('tap');
    UI.hideToast();
    // bars first: the new view is framed around them
    updateBars(name);
    const flight = rig.go(name, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 720, insets());
    invalidate();
    if (!isHub(name)) remember();
    await flight;
    invalidate();
  }

  /** Keep the current view clear of the bottom `px` pixels (0 to let go): the room slides up beside a sheet. */
  function frame(px) {
    sheetBottom = Math.max(0, Math.round(px));
    const flight = rig.go(rig.name, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420, insets());
    invalidate();
    return flight;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /** Fade out, appear at another view, fade in (a door, a drive, a change of day). */
  async function cut(name, { sound = 'door', hold = 260 } = {}) {
    const fade = document.getElementById('fade');
    UI.hideToast();
    fade.className = 'on';
    await sleep(340);
    sheetBottom = 0;
    play(sound);
    updateBars(name);
    await rig.go(name, 0, insets());
    if (!isHub(name)) remember();
    placeMarkers();
    invalidate();
    await sleep(hold);
    fade.className = '';
    await sleep(340);
  }

  /** A burst of white that fades slowly. */
  async function flash() {
    const fade = document.getElementById('fade');
    fade.className = 'flash';
    await sleep(60);
    fade.className = 'flash on';
    await sleep(900);
    fade.className = 'flash';
    await sleep(2200);
    fade.className = '';
  }

  /** Walk through several views in one go, with footsteps; the last one is where it ends. */
  async function walk(path) {
    const names = path.filter((n, i) => n !== (path[i - 1] ?? rig.name));
    if (!names.length) return;
    const last = names[names.length - 1];
    UI.hideToast();
    updateBars(last);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flight = still ? rig.go(last, 0, insets()) : rig.walk(names, { insets: insets(), onStep: () => play('step') });
    invalidate();
    if (!isHub(last)) remember();
    await flight;
    invalidate();
  }

  /** One history entry while away from the room, so the phone's back gesture steps back instead of leaving. */
  function remember() {
    try { if (!history.state?.nc) history.pushState({ nc: true }, ''); } catch { /* sandboxed frame */ }
  }

  function back() {
    if (!isHub(rig.name)) go(manifest.views[rig.name].back || 'home');
  }

  /** Tapping a thing walks up to it first; once there (or if it has no view) it is used. */
  function choose(name) {
    if (manifest.views[name] && rig.name !== name) go(name);
    else act(name);
  }

  function act(name) {
    if (UI.sheetOpen()) return;
    part.things[name]?.act?.(game);
    placeMarkers();
  }

  // ------------------------------------------------------------ game ----
  const progress = () => UI.setProgress(part.progress.count(state), part.progress);

  function restart() {
    const sound = state.sound;
    state = { ...blank(), started: true, sound };
    save();
    document.getElementById('progress').classList.remove('earned');
    part.restart?.(game);
    progress();
    updateBars('home');
    rig.go('home', 0, insets());
    { const tip = part.startTip?.(game) ?? text.startTip; if (tip) UI.toast(tip, 3600); }
    invalidate();
  }

  const recordButton = () => (part.record
    ? UI.twoStep('마지막 기록 미리 보기 (스포일러)', '한 번 더 누르면 정체가 보여요', () => { play('page'); openRecord(part.record, { onClose: invalidate }); })
    : null);

  /** What the part's own code may do. */
  const game = {
    get state() { return state; },
    get view() { return rig.name; },
    go: (name) => go(name),
    walk: (path) => walk(path),
    cut,
    flash,
    frame,
    sleep,
    get camera() { return camera; },
    get rig() { return rig; },
    world,
    save,
    play,
    invalidate,
    animate,
    updateBars,
    placeMarkers,
    restart,
    refreshProgress: progress,
    recordButton,
    openRecord: () => { play('page'); openRecord(part.record, { onClose: invalidate }); },
    repaint(key, painter) {
      paintRegion(artCanvas, manifest.art.regions, key, painter);
      world.artTexture.needsUpdate = true;
      invalidate();
    },
  };

  // ----------------------------------------------------------- input ----
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitPoint = new THREE.Vector3();

  function pick(x, y) {
    const rect = canvas.getBoundingClientRect();
    const px = x - rect.left, py = y - rect.top;
    ndc.set((px / rect.width) * 2 - 1, 1 - (py / rect.height) * 2);
    raycaster.setFromCamera(ndc, camera);
    let best = null;
    for (const h of hot) {
      if (!pickable(h)) continue;
      if (!raycaster.ray.intersectBox(h.box, hitPoint)) continue;
      const d = hitPoint.distanceTo(camera.position);
      if (!best || d < best.d) best = { name: h.name, d };
    }
    if (best) return best.name;
    // small things get a generous finger-sized halo
    for (const h of hot) {
      if (!pickable(h)) continue;
      const p = screenPoint(h.center);
      const d = Math.hypot(p.x - px, p.y - py);
      if (p.front && d < 34 && (!best || d < best.d)) best = { name: h.name, d };
    }
    return best?.name || null;
  }

  // A finger may land on the room or on one of its pointers: either way, dragging looks around.
  const pointers = new Map();
  let pinched = false;
  function press(e) {
    wake();
    const onRoom = e.target === canvas;
    if (onRoom) canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), dragged: false, onRoom });
    if (pointers.size > 1) pinched = true;
  }
  function slide(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const before = Math.hypot(a.x - b.x, a.y - b.y);
      p.x = e.clientX;
      p.y = e.clientY;
      const after = Math.hypot(a.x - b.x, a.y - b.y);
      if (before > 10 && after > 10) { rig.pinch(after / before); invalidate(); }
      return;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    // distance from where the finger landed, so jitter never turns a tap into a drag
    if (!p.dragged && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 12) {
      p.dragged = true;
      // handing the finger to the room also cancels the click of the pointer it started on
      canvas.setPointerCapture(e.pointerId);
    }
    if (p.dragged) {
      rig.look(dx / canvas.clientWidth, dy / canvas.clientHeight);
      invalidate();
    }
  }
  function release(e, cancelled) {
    wake(); // lifting a finger counts as the gesture phones require before playing sound
    const p = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (!pointers.size) {
      const tap = p && p.onRoom && !cancelled && !pinched && !p.dragged && performance.now() - p.t < 700;
      pinched = false;
      if (tap && !rig.flight && !UI.sheetOpen()) {
        const name = pick(e.clientX, e.clientY);
        if (name) choose(name);
      }
    }
  }
  for (const surface of [canvas, layer]) {
    surface.addEventListener('pointerdown', press);
    surface.addEventListener('pointermove', slide);
    surface.addEventListener('pointerup', (e) => release(e, false));
    surface.addEventListener('pointercancel', (e) => release(e, true));
  }
  // A tap on the room acts on pointerup, so stop the browser's follow-up click:
  // it would land on whatever just opened under the finger and press or close it.
  canvas.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); rig.pinch(Math.exp(-e.deltaY * 0.0012)); invalidate(); }, { passive: false });

  document.getElementById('back').addEventListener('click', () => { wake(); back(); });
  document.getElementById('hint').addEventListener('click', () => {
    wake();
    play('page');
    const { list, level, onMore } = part.hints(game);
    UI.hints({ title: text.hintTitle, list, level, onMore, moreLabel: text.moreHint, endText: text.noMoreHint });
    placeMarkers();
  });
  document.getElementById('menu').addEventListener('click', () => {
    wake();
    const info = renderer.info.render;
    UI.menu({
      help: text.help,
      sound: state.sound,
      onSound: (on) => { state.sound = on; setSound(on); wake(); save(); },
      onRestart: restart,
      stats: `켜는 데 ${(readyMs / 1000).toFixed(1)}초 · 그리기 ${info.calls}번 · 삼각형 ${(info.triangles / 10000).toFixed(1)}만 개`,
      onMeasure: measure,
      extra: [recordButton()],
    });
  });

  /** Sway the camera for three seconds and report how smoothly this phone draws it. */
  async function measure() {
    await go('home');
    const frames = [];
    probe = { frames };
    const view = rig.spec('home');
    await animate(3000, (t) => {
      rig.yaw = Math.sin(t * Math.PI * 4) * view.yaw * 0.8;
      rig.apply();
    });
    probe = null;
    rig.yaw = 0;
    rig.apply();
    invalidate();
    const usable = frames.slice(2).sort((a, b) => a - b);
    if (usable.length < 5) return UI.toast('측정하지 못했어요. 다시 해 주세요.');
    const mean = usable.reduce((a, b) => a + b, 0) / usable.length;
    const slow = usable[Math.floor(usable.length * 0.95)];
    UI.toast(`초당 ${(1000 / mean).toFixed(0)}장 · 느린 순간 ${slow.toFixed(0)}ms`, 6000);
  }

  /** Close what is on top, or step back one view. */
  function stepBack() {
    if (!UI.sheetOpen()) back();
    else if (UI.sheetDismissable()) { UI.closeSheet(); invalidate(); }
  }

  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') stepBack(); });
  window.addEventListener('popstate', () => {
    stepBack();
    if (!isHub(rig.name) || UI.sheetOpen()) remember();
  });
  UI.onSheetOpen(remember);

  canvas.addEventListener('webglcontextrestored', invalidate);

  if (part.ambient) {
    const every = 1000 / (part.ambient.hz || 12);
    setInterval(() => {
      if (document.hidden || rig.flight || UI.sheetOpen()) return;
      if (part.ambient.step(performance.now() / 1000, game)) invalidate();
    }, every);
  }

  setSound(state.sound);
  part.setup?.(game);
  progress();
  updateBars('home');
  resize();
  new ResizeObserver(resize).observe(canvas);
  await renderer.compileAsync(scene, camera);
  draw();
  placeMarkers();
  const readyMs = performance.now() - t0;
  UI.loading(null);
  invalidate();

  UI.intro({
    text,
    canResume: state.started,
    onStart: () => { wake(); restart(); },
    onResume: () => { wake(); UI.toast(part.resumeTip?.(game) ?? text.resumeTip, 3600); invalidate(); },
  });

  if (new URLSearchParams(location.search).has('debug')) {
    window.__nc = {
      rig, renderer, scene, camera, invalidate, go, walk, act, hot,
      info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, ms: readyMs }),
      pickAt: pick,
      screenOf: (name) => screenPoint(byName.get(name).center),
      state: () => state,
      visible: (name) => present(byName.get(name)),
    };
  }
}
