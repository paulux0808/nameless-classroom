// Tap-to-move camera: named viewpoints, eased flights, a little look-around and zoom.
import * as THREE from 'three';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Rig {
  constructor(camera, views, limits) {
    this.camera = camera;
    this.views = views;
    this.name = 'home';
    this.aspect = 1;
    this.height = 1;
    // pixels of the screen covered by the bars above and below the room
    this.insets = { top: 0, bottom: 0 };
    this.yaw = 0;
    this.pitch = 0;
    this.zoom = 1;
    this.flight = null;
    this.pose = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50, exposure: 1, shift: 0 };
    this.exposure = 1;
    this.shift = 0;
    // room the camera is allowed to occupy
    this.limits = new THREE.Box3(new THREE.Vector3(...limits[0]), new THREE.Vector3(...limits[1]));
  }

  /** A view's settings for the current screen shape. */
  spec(name) {
    const view = this.views[name];
    if (!view) throw new Error(`unknown view "${name}"`);
    return this.aspect < 0.85 && view.tall ? { ...view, ...view.tall } : view;
  }

  /** Camera pose for a view at the current screen shape. */
  target(name) {
    const v = this.spec(name);
    const pos = new THREE.Vector3(...v.pos);
    const look = new THREE.Vector3(...v.look);
    const { top, bottom } = this.insets;
    // a waypoint on a walk keeps whatever lens it names and never backs away
    if (v.fov) return { pos, look, fov: v.fov, exposure: v.exposure ?? 1, shift: clamp((bottom - top) / 2 / this.height, -0.15, 0.15) };
    const [w, h] = v.frame;
    // the subject has to fit in the part of the screen the bars leave free
    const free = clamp(1 - (top + bottom) / this.height, 0.55, 1);
    const half = Math.max(h / 2 / free, w / 2 / this.aspect);
    const need = (distance) => 2 * Math.atan(half / distance);
    // On narrow screens widen the lens first, then step back if that is not enough.
    let fov = need(pos.distanceTo(look));
    const maxFov = THREE.MathUtils.degToRad(name === 'home' || v.hub ? 72 : 56);
    if (fov > maxFov) {
      const wanted = half / Math.tan(maxFov / 2);
      const back = pos.clone().sub(look).normalize().multiplyScalar(wanted).add(look);
      // a view inside a room may only step back as far as that room allows
      const room = v.bounds ? new THREE.Box3(new THREE.Vector3(...v.bounds[0]), new THREE.Vector3(...v.bounds[1])) : this.limits;
      back.clamp(room.min, room.max);
      pos.copy(back);
      fov = need(pos.distanceTo(look));
    }
    return {
      pos, look, fov: clamp(THREE.MathUtils.radToDeg(fov), 22, 84), exposure: v.exposure ?? 1,
      shift: clamp((bottom - top) / 2 / this.height, -0.15, 0.15),
    };
  }

  resize(aspect, height, insets) {
    this.aspect = aspect;
    this.height = height;
    this.insets = insets;
    if (!this.flight) this.pose = this.target(this.name);
    else Object.assign(this.flight.to, this.target(this.name));
    this.apply();
  }

  go(name, ms = 720, insets = this.insets) {
    const from = { pos: this.camera.position.clone(), look: this.lookPoint(), fov: this.camera.fov, exposure: this.exposure, shift: this.shift };
    this.name = name;
    this.insets = insets;
    const to = this.target(name);
    this.yaw = 0;
    this.pitch = 0;
    this.zoom = 1;
    if (this.flight) this.flight.resolve(false);
    return new Promise((resolve) => {
      if (ms <= 0) {
        this.flight = null;
        this.pose = to;
        this.apply();
        resolve(true);
        return;
      }
      this.flight = { from, to, start: null, ms, resolve };
    });
  }

  /**
   * Walk through several views as one continuous path (doorways included): the
   * camera follows a smooth curve at walking pace, with a faint bob.
   */
  walk(names, { insets = this.insets, speed = 1.6, stride = 0.74, onStep } = {}) {
    const from = { pos: this.camera.position.clone(), look: this.lookPoint(), fov: this.camera.fov, exposure: this.exposure, shift: this.shift };
    this.name = names[names.length - 1];
    this.insets = insets;
    const stops = [from, ...names.map((n) => this.target(n))];
    this.yaw = 0;
    this.pitch = 0;
    this.zoom = 1;
    if (this.flight) this.flight.resolve(false);
    const gaps = stops.slice(1).map((s, i) => s.pos.distanceTo(stops[i].pos));
    const total = gaps.reduce((sum, g) => sum + g, 0);
    const reach = [0];
    gaps.forEach((g, i) => reach.push(reach[i] + g / (total || 1)));
    const curve = (key) => new THREE.CatmullRomCurve3(stops.map((s) => s[key]), false, 'centripetal');
    const ms = clamp((total / speed) * 1000, 1100, 9000);
    return new Promise((resolve) => {
      this.flight = {
        to: stops[stops.length - 1], start: null, ms, resolve,
        walk: { stops, reach, total, pos: curve('pos'), look: curve('look'), stride, onStep, steps: -1 },
      };
    });
  }

  lookPoint() {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    return dir.multiplyScalar(this.pose.pos.distanceTo(this.pose.look)).add(this.camera.position);
  }

  /** Drag by a fraction of the screen. */
  look(dx, dy) {
    if (this.flight) return;
    const view = this.spec(this.name);
    const wide = view.yaw ?? 0.14, tall = view.pitch ?? 0.1;
    const span = THREE.MathUtils.degToRad(this.camera.fov);
    this.yaw = clamp(this.yaw + dx * span * this.aspect, -wide, wide);
    this.pitch = clamp(this.pitch - dy * span, -tall, tall);
    this.apply();
  }

  pinch(factor) {
    if (this.flight) return;
    this.zoom = clamp(this.zoom / factor, 0.55, 1.12);
    this.apply();
  }

  apply(pose = this.pose) {
    const cam = this.camera;
    this.exposure = pose.exposure;
    this.shift = pose.shift;
    cam.position.copy(pose.pos);
    const dir = pose.look.clone().sub(pose.pos);
    const sph = new THREE.Spherical().setFromVector3(dir);
    sph.theta += this.yaw;
    sph.phi = clamp(sph.phi + this.pitch, 0.2, Math.PI - 0.2);
    cam.lookAt(new THREE.Vector3().setFromSpherical(sph).add(pose.pos));
    cam.fov = pose.fov * this.zoom;
    // slide the picture so its centre sits between the bars (this also sets the aspect)
    cam.setViewOffset(this.aspect * 1000, 1000, 0, pose.shift * 1000, this.aspect * 1000, 1000);
    cam.updateMatrixWorld();
  }

  /** The camera pose a moment into a walk. */
  walkPose(f, t) {
    const w = f.walk;
    // brisk in the middle, gentle at both ends
    const u = clamp(0.55 * t + 0.45 * t * t * (3 - 2 * t), 0, 1);
    let i = 0;
    while (i < w.reach.length - 2 && u > w.reach[i + 1]) i++;
    const span = w.reach[i + 1] - w.reach[i] || 1;
    const frac = clamp((u - w.reach[i]) / span, 0, 1);
    const at = (i + frac) / (w.stops.length - 1);
    const a = w.stops[i], b = w.stops[i + 1];
    const mix = frac * frac * (3 - 2 * frac);
    const pos = w.pos.getPoint(at);
    const dist = u * w.total;
    const steps = Math.floor(dist / w.stride);
    if (steps !== w.steps) {
      w.onStep?.(steps);
      w.steps = steps;
    }
    // a step is a small dip and rise; none at the very start or end
    pos.y += Math.sin((dist / w.stride) * Math.PI) * 0.012 * Math.sin(Math.PI * t) ** 0.6;
    return {
      pos, look: w.look.getPoint(at),
      fov: a.fov + (b.fov - a.fov) * mix,
      exposure: a.exposure + (b.exposure - a.exposure) * mix,
      shift: a.shift + (b.shift - a.shift) * mix,
    };
  }

  /** Advance a flight. Returns true while the camera is still moving. */
  update(now) {
    const f = this.flight;
    if (!f) return false;
    if (f.start === null) f.start = now;
    const t = clamp((now - f.start) / f.ms, 0, 1);
    if (f.walk) {
      this.pose = this.walkPose(f, t);
      this.apply();
      if (t >= 1) {
        this.pose = f.to;
        this.flight = null;
        this.apply();
        f.resolve(true);
        return false;
      }
      return true;
    }
    const k = ease(t);
    this.pose = {
      pos: f.from.pos.clone().lerp(f.to.pos, k),
      look: f.from.look.clone().lerp(f.to.look, k),
      fov: f.from.fov + (f.to.fov - f.from.fov) * k,
      exposure: f.from.exposure + (f.to.exposure - f.from.exposure) * k,
      shift: f.from.shift + (f.to.shift - f.from.shift) * k,
    };
    this.apply();
    if (t >= 1) {
      this.pose = f.to;
      this.flight = null;
      this.apply();
      f.resolve(true);
      return false;
    }
    return true;
  }
}
