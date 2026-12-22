import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { coverMap } from '../vision/face-metrics';
import type { Body, FaceObs, Pair, Point, Vec3 } from '../vision/types';
import { Beam, Flare, Sparks } from './effects';
import { arm, chest, helmet, palmLight, shoulder } from './gear/armor';
import { headMask, visor } from './gear/visor';
import type { MoveReader, PowerIndex, Signals } from './moves';
import { animate, robot } from './robots';
import { Smooth } from './smooth';
import { Range, place, type Target } from './targets';

const V2 = THREE.Vector2;
type V = THREE.Vector2;
/** Part of the canvas, in pixels with y up. */
interface Rect { x: number; y: number; w: number; h: number }
/** Render layers: gear stays inside the camera panel, robots inside the battlefield, effects cross both. */
const GEAR = 1, ROBOTS = 2, EFFECTS = 3;
const onLayer = <T extends THREE.Object3D>(o: T, layer: number) => { o.traverse((m) => m.layers.set(layer)); return o; };

/** Everything drawn for one player, refreshed each frame. Positions are screen pixels with y up. */
interface Anchors {
  size: number;
  head: V;
  eyes: V;
  aim: V;
  shoulders: Pair<V | null>;
  elbows: Pair<V | null>;
  wrists: Pair<V | null>;
  palms: Pair<V | null>;
}

interface Suit {
  root: THREE.Group;
  /** Moves gear to the anchors. */
  pose(a: Anchors, turn: THREE.Quaternion, s: Signals): void;
}

/** An effect runs until it returns false. */
type Effect = { step(t: number, dt: number): boolean; end(): void };

export class Hero {
  anchors: Anchors | null = null;
  readonly suit: Suit;
  private smooth = new Map<string, Smooth>();
  private lastFace = 0;
  private lastSeen = new Map<string, number>();
  private restPitch = 0.52;
  private restYaw = 0;

  constructor(readonly id: string, readonly reader: MoveReader) {
    this.suit = id === 'iron-man' ? armorSuit() : visorSuit();
    this.suit.root.visible = false;
  }

  follow(face: FaceObs | null, body: Body | null, signals: Signals, stage: Stage, now: number) {
    if (!face) {
      // Hold the last position briefly so a dropped frame does not flicker.
      if (now - this.lastFace > 250) { this.anchors = null; this.suit.root.visible = false; this.smooth.forEach((s) => s.reset()); }
      return;
    }
    this.lastFace = now;
    const H = stage.frameHeight;
    const soft = (key: string, value: number[], cut?: number) => {
      let s = this.smooth.get(key);
      if (!s) this.smooth.set(key, (s = new Smooth(cut)));
      return s.next(value, now);
    };
    const [size] = soft('size', [face.box.h * H], 1) as [number];
    const spot = (key: string, p: Point | null): V | null => {
      if (p) { this.lastSeen.set(key, now); const s = stage.toScreen(p); return new V2(...(soft(key, [s.x, s.y]) as [number, number])); }
      if (now - (this.lastSeen.get(key) ?? -1e9) > 250) this.smooth.get(key)?.reset();
      return null;
    };
    const pair = (key: string, p?: Pair<Point | null>): Pair<V | null> => [spot(key + 0, p?.[0] ?? null), spot(key + 1, p?.[1] ?? null)];
    const head = spot('head', { x: face.box.x + face.box.w / 2, y: face.box.y + face.box.h / 2 })!;
    const eyes = spot('eyes', face.eyes)!;
    // Aim is measured from how this player normally holds their head.
    if (!signals.temple[0] && !signals.temple[1]) {
      this.restPitch += (face.pitch - this.restPitch) * 0.01;
      // Looking at the battlefield means looking slightly off centre, so that counts as straight ahead.
      this.restYaw = THREE.MathUtils.clamp(this.restYaw + (face.yaw - this.restYaw) * 0.01, -0.3, 0.3);
    }
    const [aimX, aimY] = soft('aim', stage.inField(THREE.MathUtils.clamp(0.5 - (face.yaw - this.restYaw) * 0.85, 0.03, 0.97),
      THREE.MathUtils.clamp(0.5 + (face.pitch - this.restPitch) * 1.6, 0.05, 0.95)).toArray(), 1.4) as [number, number];
    const turn = headTurn(soft('right', face.right) as Vec3, soft('up', face.up) as Vec3);
    this.anchors = {
      size, head, eyes, aim: new V2(aimX, aimY),
      shoulders: pair('sh', body?.shoulders), elbows: pair('el', body?.elbows), wrists: pair('wr', body?.wrists),
      palms: pair('pa', body?.hands && [body.hands[0]?.palm ?? null, body.hands[1]?.palm ?? null]),
    };
    this.suit.root.visible = true;
    this.suit.pose(this.anchors, turn, signals);
  }
}

/** Camera-space head axes to a rotation in the mirrored picture. */
function headTurn(right: Vec3, up: Vec3) {
  const x = new THREE.Vector3(right[0], right[1], right[2]);
  const y = new THREE.Vector3(-up[0], -up[1], -up[2]);
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  y.crossVectors(z, x).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.normalize(), y, z));
}

/** Stretches a y-up part between two joints. */
function span(part: THREE.Object3D, a: V | null, b: V | null, size: number, z: number) {
  part.visible = !!a && !!b;
  if (!a || !b) return;
  const d = b.clone().sub(a);
  part.position.set(a.x, a.y, z);
  part.rotation.set(0, 0, Math.atan2(d.y, d.x) - Math.PI / 2);
  part.scale.set(size, d.length(), size);
}

function armorSuit(): Suit {
  const root = new THREE.Group();
  const head = helmet(), plate = chest();
  const sides = [0, 1].map(() => ({ upper: arm(false), fore: arm(true), cap: shoulder(), palm: palmLight() }));
  root.add(plate, head, ...sides.flatMap((s) => [s.upper, s.fore, s.cap, s.palm]));
  return { root, pose(a, turn, signals) {
    const s = a.size;
    head.position.set(a.head.x, a.head.y + s * 0.17, 400);
    head.quaternion.copy(turn);
    head.scale.setScalar(s * 1.16);
    const [l, r] = a.shoulders;
    plate.visible = !!l && !!r;
    if (l && r) {
      const across = r.clone().sub(l), width = Math.max(across.length(), s * 1.4) / 2.1;
      const tilt = Math.atan2(across.y, across.x), mid = l.clone().add(r).multiplyScalar(0.5);
      plate.position.set(mid.x + Math.sin(tilt) * width, mid.y - Math.cos(tilt) * width * 0.86, 0);
      plate.rotation.set(0, 0, tilt);
      plate.scale.setScalar(width);
    }
    sides.forEach((p, i) => {
      span(p.upper, a.shoulders[i]!, a.elbows[i]!, s, 150);
      span(p.fore, a.elbows[i]!, a.wrists[i]!, s, 550);
      p.cap.visible = !!a.shoulders[i];
      if (a.shoulders[i]) { p.cap.position.set(a.shoulders[i]!.x, a.shoulders[i]!.y, 200); p.cap.scale.setScalar(s); p.cap.rotation.z = i === 0 ? 0.5 : -0.5; }
      p.palm.visible = !!a.palms[i] && signals.palm[i]!;
      if (a.palms[i]) { p.palm.position.set(a.palms[i]!.x, a.palms[i]!.y, 700); p.palm.scale.setScalar(s); }
    });
  } };
}

function visorSuit(): Suit {
  const root = new THREE.Group();
  root.add(visor(), headMask());
  return { root, pose(a, turn) {
    root.position.set(a.eyes.x, a.eyes.y, 400);
    root.quaternion.copy(turn);
    root.scale.setScalar(a.size * 1.04);
  } };
}

/** One 3D layer over both panels: robots on the battlefield, gear on the camera picture, and powers flying between them. */
export class Stage {
  width = 1; height = 1; frameHeight = 1;
  private field: Rect = { x: 0, y: 0, w: 1, h: 1 };
  private view: Rect = { x: 0, y: 0, w: 1, h: 1 };
  readonly range = new Range();
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
  private sparks = new Sparks();
  private bots = new Map<number, THREE.Group>();
  private effects: Effect[] = [];
  private map = coverMap(1280, 720, 1280, 720);
  private last = 0;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const key = new THREE.DirectionalLight('#fff4e2', 2.2);
    key.position.set(-400, 900, 1200);
    this.camera.position.z = 0;
    key.layers.enableAll();
    this.renderer.autoClear = false;
    this.scene.add(key, onLayer(this.sparks.points, EFFECTS));
  }

  add(hero: Hero) { this.scene.add(onLayer(hero.suit.root, GEAR)); }

  resize(video: HTMLVideoElement, field: HTMLElement) {
    const all = this.canvas.getBoundingClientRect(), w = Math.round(all.width), h = Math.round(all.height);
    if (!w || !h) return;
    if (w !== this.width || h !== this.height) {
      this.width = w; this.height = h;
      this.renderer.setSize(w, h, false);
      this.camera.right = w; this.camera.top = h;
      this.camera.updateProjectionMatrix();
    }
    const rect = (e: HTMLElement): Rect => {
      const r = e.getBoundingClientRect();
      return { x: r.left - all.left, y: all.bottom - r.bottom, w: r.width, h: r.height };
    };
    this.field = rect(field);
    this.view = rect(video);
    this.map = coverMap(video.videoWidth || 1280, video.videoHeight || 720, this.view.w, this.view.h);
    this.frameHeight = this.map(0, 0).h;
  }

  /** Camera fractions to stage pixels, mirrored, y up. */
  toScreen(p: Point): V { const s = this.map(p.x, p.y); return new V2(this.view.x + s.x, this.view.y + this.view.h - s.y); }

  /** Battlefield fractions (y down) to stage pixels. */
  inField(x: number, y: number): V { return new V2(this.field.x + x * this.field.w, this.field.y + (1 - y) * this.field.h); }

  private spot(t: Target): V {
    const p = place(t);
    return this.inField(p.x, p.y - (t.kind === 'walker' ? p.size * 0.55 : 0));
  }
  private near(p: V, reach: number, except: Target[] = []) {
    return this.range.nearest((p.x - this.field.x) / this.field.w, 1 - (p.y - this.field.y) / this.field.h, reach, except);
  }

  private hit(t: Target, damage: number, colour: string) {
    const at = this.spot(t), size = place(t).size * this.field.h;
    if (this.range.damage(t, damage)) {
      this.sparks.burst(at, colour, 46, size * 3.2, size * 0.17);
      this.sparks.burst(at, '#3ff0b8', 14, size * 2, size * 0.12);
      this.flash(at, size * 3, colour, 0.28);
    } else this.sparks.burst(at, colour, 3, size * 2, size * 0.1);
  }

  private flash(at: V, size: number, colour: string, seconds: number) {
    const f = new Flare(colour);
    this.scene.add(onLayer(f.mesh, EFFECTS));
    this.run({ step: (t) => { f.set(at, size * (0.6 + t), Math.max(0, 1 - t / seconds)); return t < seconds; },
      end: () => { this.scene.remove(f.mesh); f.dispose(); } });
  }

  private run(e: Effect) { this.effects.push(Object.assign(e, { t: 0 })); }

  /** Beams that follow the player for `seconds`. `lines` returns start, end and widths each frame. */
  private beams(colour: string, seconds: number, lines: (t: number, dt: number) => { a: V; b: V; from: number; to: number }[] | null) {
    const pool: { beam: Beam; tip: Flare; root: Flare }[] = [];
    this.run({
      step: (t, dt) => {
        const list = t < seconds ? lines(t, dt) : null;
        if (!list) return false;
        const power = Math.min(1, t / 0.06, (seconds - t) / 0.12);
        while (pool.length < list.length) {
          const p = { beam: new Beam(colour), tip: new Flare(colour), root: new Flare(colour) };
          pool.push(p); this.scene.add(...[p.beam, p.tip, p.root].map((e) => onLayer(e.mesh, EFFECTS)));
        }
        pool.forEach((p, i) => {
          const l = list[i];
          p.beam.mesh.visible = p.tip.mesh.visible = p.root.mesh.visible = !!l;
          if (!l) return;
          p.beam.set(l.a, l.b, l.from, l.to, t, power);
          p.root.set(l.a, l.from * 2.6, power);
          p.tip.set(l.b, l.to * 1.8, power);
          if (Math.random() < 0.6) this.sparks.burst(l.b, colour, 2, 260, 16);
        });
        return true;
      },
      end: () => pool.forEach((p) => { this.scene.remove(p.beam.mesh, p.tip.mesh, p.root.mesh); p.beam.dispose(); p.tip.dispose(); p.root.dispose(); }),
    });
  }

  fire(hero: Hero, power: PowerIndex, signals: Signals) {
    if (hero.id === 'cyclops') this.cyclops(hero, power);
    else this.ironMan(hero, power, signals);
  }

  private cyclops(hero: Hero, power: PowerIndex) {
    const colour = '#ff4a1c';
    if (power === 0) {
      this.beams(colour, 0.75, (_t, dt) => {
        const a = hero.anchors; if (!a) return null;
        const target = this.near(a.aim, 0.2), b = target ? this.spot(target) : a.aim;
        if (target) this.hit(target, 60 * dt, colour);
        return [{ a: a.eyes, b, from: a.size * 0.3, to: a.size * 0.22 }];
      });
    } else if (power === 1) {
      this.beams(colour, 1.4, (_t, dt) => {
        const a = hero.anchors; if (!a) return null;
        for (const t of [...this.range.list]) this.hit(t, 26 * dt, colour);
        return [-1, -0.5, 0, 0.5, 1].map((k) => ({ a: a.eyes, b: this.inField(0.5 + k * 0.4, 0.55), from: a.size * 0.24, to: a.size * 0.5 }));
      });
    } else {
      const a = hero.anchors; if (!a) return;
      const chain: Target[] = [];
      let from = a.aim;
      for (let k = 0; k < 5; k++) { const t = this.near(from, k ? 0.6 : 0.5, chain); if (!t) break; chain.push(t); from = this.spot(t); }
      const struck = new Set<Target>();
      this.beams(colour, 0.9, (t) => {
        const now = hero.anchors; if (!now) return null;
        const reach = Math.min(chain.length, Math.floor(t / 0.09) + 1);
        const points = [now.eyes, ...chain.slice(0, reach).map((c) => this.spot(c))];
        for (const c of chain.slice(0, reach)) if (!struck.has(c)) { struck.add(c); this.hit(c, 45, colour); }
        if (points.length === 1) points.push(now.aim);
        return points.slice(1).map((b, i) => ({ a: points[i]!, b, from: now.size * 0.2, to: now.size * 0.2 }));
      });
    }
  }

  private ironMan(hero: Hero, power: PowerIndex, signals: Signals) {
    const colour = '#ffb35c', a = hero.anchors;
    if (!a) return;
    if (power === 0) {
      const i = signals.palm[0] && a.palms[0] ? 0 : 1;
      const palm = a.palms[i], shoulderAt = a.shoulders[i] ?? a.head;
      if (!palm) return;
      // Reaching left, right or up from the shoulder points at that part of the battlefield.
      const reach = palm.clone().sub(shoulderAt).divideScalar(a.size);
      const aim = this.inField(THREE.MathUtils.clamp(0.5 + reach.x * 0.22, 0, 1), THREE.MathUtils.clamp(0.6 - reach.y * 0.2, 0, 1));
      const target = this.near(aim, 0.45);
      const miss = target ? null : aim;
      let last = miss ?? this.spot(target!);
      if (target) this.hit(target, 25, colour);
      this.beams(colour, 0.24, () => {
        const start = hero.anchors?.palms[i] ?? palm;
        if (target && this.range.list.includes(target)) last = this.spot(target);
        return [{ a: start, b: last, from: a.size * 0.42, to: a.size * 0.18 }];
      });
    } else if (power === 1) {
      this.beams(colour, 1.5, (_t, dt) => {
        const now = hero.anchors, [l, r] = now?.shoulders ?? [null, null]; if (!now || !l || !r) return null;
        const start = l.clone().add(r).multiplyScalar(0.5); start.y -= now.size * 0.62;
        const target = this.near(now.aim, 0.6), b = target ? this.spot(target) : this.inField(0.5, 0.55);
        // Everything close to the end of the beam burns too.
        for (const t of [...this.range.list]) if (this.spot(t).distanceTo(b) < this.field.w * 0.13) this.hit(t, 75 * dt, colour);
        return [{ a: start, b, from: now.size * 0.55, to: now.size * 0.95 }];
      });
    } else {
      const i = signals.forearm[0] ? 0 : 1, start = (a.wrists[i] ?? a.head).clone();
      const taken: Target[] = [];
      for (let k = 0; k < 6; k++) {
        const target = this.near(this.inField(0.5, 0.4), 2, taken) ?? taken[k % (taken.length || 1)] ?? null;
        if (target && !taken.includes(target)) taken.push(target);
        this.missile(start, target, k, colour);
      }
    }
  }

  private missile(start: V, target: Target | null, k: number, colour: string) {
    const f = new Flare(colour), delay = k * 0.07, time = 0.75;
    this.scene.add(onLayer(f.mesh, EFFECTS));
    const side = new V2((k % 2 ? 1 : -1) * (80 + 45 * k), 260 + 30 * k);
    let end = target ? this.spot(target) : this.inField(0.2 + 0.12 * k, 0.5);
    this.run({
      step: (t) => {
        const u = (t - delay) / time;
        if (u < 0) { f.mesh.visible = false; return true; }
        if (target && this.range.list.includes(target)) end = this.spot(target);
        const p = start.clone().multiplyScalar((1 - u) ** 2).addScaledVector(start.clone().add(side), 2 * u * (1 - u)).addScaledVector(end, u * u);
        if (u >= 1) { if (target) this.hit(target, 25, colour); this.flash(end, 170, colour, 0.25); this.sparks.burst(end, colour, 12, 340, 18); return false; }
        f.set(p, 46, 1);
        this.sparks.burst(p, colour, 1, 40, 15);
        return true;
      },
      end: () => { this.scene.remove(f.mesh); f.dispose(); },
    });
  }

  /** Returns how many robots got past this frame. */
  frame(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
    this.last = now;
    const passed = this.range.update(dt);
    const alive = new Set(this.range.list.map((t) => t.id));
    this.bots.forEach((g, id) => { if (!alive.has(id)) { this.scene.remove(g); free(g); this.bots.delete(id); } });
    for (const t of this.range.list) {
      let g = this.bots.get(t.id);
      if (!g) { g = robot(t.kind); this.bots.set(t.id, g); this.scene.add(onLayer(g, ROBOTS)); }
      const p = place(t), shake = t.hitAt >= 0 && t.age - t.hitAt < 0.12 ? (Math.random() - 0.5) * 9 : 0;
      animate(g, t.kind, t.age);
      const at = this.inField(p.x, p.y);
      g.position.set(at.x + shake, at.y, 1700 - t.depth * 700);
      g.scale.setScalar(p.size * this.field.h);
    }
    this.effects = this.effects.filter((e) => {
      const live = e as Effect & { t: number };
      live.t += dt;
      const keep = live.step(live.t, dt);
      if (!keep) live.end();
      return keep;
    });
    this.sparks.update(dt);
    this.renderer.setScissorTest(false);
    this.renderer.clear();
    this.draw(ROBOTS, this.field);
    this.draw(GEAR, this.view);
    this.draw(EFFECTS);
    return passed.length;
  }

  private draw(layer: number, inside?: Rect) {
    this.renderer.setScissorTest(!!inside);
    if (inside) this.renderer.setScissor(inside.x, inside.y, inside.w, inside.h);
    this.camera.layers.set(layer);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.effects.forEach((e) => e.end());
    this.sparks.dispose();
    free(this.scene);
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

function free(o: THREE.Object3D) {
  o.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
}
