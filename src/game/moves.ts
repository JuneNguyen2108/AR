import type { Body, FaceObs, Pair, Point } from '../vision/types';

/** What a player is doing right now, before any timing. All distances are in face heights, so range does not matter. */
export interface Signals { temple: Pair<boolean>; palm: Pair<boolean>; forearm: Pair<boolean>; ribs: boolean }

const NONE: Signals = { temple: [false, false], palm: [false, false], forearm: [false, false], ribs: false };

export function readSignals(face: FaceObs, body: Body | null, aspect: number): Signals {
  if (!body) return NONE;
  const h = face.box.h, cx = face.box.x + face.box.w / 2;
  const d = (a: Point, b: Point) => Math.hypot((a.x - b.x) * aspect, a.y - b.y) / h;
  const each = (fn: (side: 0 | 1) => boolean): Pair<boolean> => [fn(0), fn(1)];

  const temple = each((s) => {
    const tip = body.hands[s]?.tip ?? body.fingers[s], wrist = body.wrists[s], shoulder = body.shoulders[s];
    if (!tip || !wrist) return false;
    // A hand on its own side of the head. Across the face does not count.
    const target = { x: cx + ((s === 0 ? 1 : -1) * 0.48 * h) / aspect, y: face.eyes.y };
    return d(tip, target) < 0.7 && (!shoulder || wrist.y < shoulder.y);
  });
  const palm = each((s) => {
    const hand = body.hands[s], wrist = body.wrists[s], shoulder = body.shoulders[s];
    return !temple[s] && hand?.shape === 'open' && !!wrist && !!shoulder && wrist.y < shoulder.y + 1.1 * h;
  });
  const forearm = each((s) => {
    const elbow = body.elbows[s], wrist = body.wrists[s], shoulder = body.shoulders[s];
    if (temple[s] || !elbow || !wrist || !shoulder || body.hands[s]?.shape !== 'fist') return false;
    const rise = (elbow.y - wrist.y) / h, lean = (Math.abs(elbow.x - wrist.x) * aspect) / h;
    return rise > 0.7 && lean < rise * 0.6 && wrist.y < shoulder.y;
  });
  const tucked = each((s) => {
    const elbow = body.elbows[s], wrist = body.wrists[s], shoulder = body.shoulders[s];
    if (!elbow || !wrist || !shoulder) return false;
    const drop = (wrist.y - shoulder.y) / h, side = (Math.abs(wrist.x - shoulder.x) * aspect) / h;
    return drop > 0.5 && drop < 2.3 && side < 1.1 && bend(shoulder, elbow, wrist, aspect) < 125;
  });
  return { temple, palm, forearm, ribs: tucked[0] && tucked[1] };
}

/** Elbow angle in degrees: 180 is a straight arm. */
function bend(a: Point, b: Point, c: Point, aspect: number) {
  const u = [(a.x - b.x) * aspect, a.y - b.y] as const, v = [(c.x - b.x) * aspect, c.y - b.y] as const;
  const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}

export type PowerIndex = 0 | 1 | 2;
export interface MoveSpec {
  /** Milliseconds the pose must be held. */
  hold: number;
  /** Milliseconds before it can fire again. */
  recharge: number;
  test(s: Signals, nodded: boolean): boolean;
}

/** Heroes that can be played today. Index matches `powers` in data/characters.ts. */
export const MOVES: Record<string, readonly [MoveSpec, MoveSpec, MoveSpec]> = {
  cyclops: [
    { hold: 200, recharge: 1100, test: (s) => s.temple[0] !== s.temple[1] },
    { hold: 350, recharge: 7000, test: (s) => s.temple[0] && s.temple[1] },
    { hold: 0, recharge: 8000, test: (s, nodded) => nodded && s.temple[0] !== s.temple[1] },
  ],
  'iron-man': [
    { hold: 150, recharge: 750, test: (s) => s.palm[0] || s.palm[1] },
    { hold: 1000, recharge: 9000, test: (s) => s.ribs },
    { hold: 400, recharge: 6000, test: (s) => s.forearm[0] || s.forearm[1] },
  ],
};
/** Heroes whose moves depend on an open palm or a fist. */
export const needsHands = (id: string) => id === 'iron-man';
export const isPlayable = (id: string) => id in MOVES;

/** Tracking drops the odd frame; a gap this short does not break a hold. */
const GAP = 300;
const NOD_WINDOW = 500, NOD_DEPTH = 0.06, NOD_TURN = 0.2;

/** Turns poses into "fire power N", with holds, recharge and nod detection. */
export class MoveReader {
  private started: (number | null)[] = [null, null, null];
  private seen = [0, 0, 0];
  private fired = [-Infinity, -Infinity, -Infinity];
  private poses: { at: number; pitch: number; yaw: number }[] = [];

  constructor(private moves: readonly MoveSpec[]) {}

  /** Returns the power to fire this frame, or null. Later powers win, as they need more specific poses. */
  update(signals: Signals, head: { pitch: number; yaw: number } | null, now: number): PowerIndex | null {
    const nodded = this.nod(head, now);
    let fire: PowerIndex | null = null;
    this.moves.forEach((m, i) => {
      if (m.test(signals, nodded)) { this.started[i] ??= now; this.seen[i] = now; }
      else if (now - this.seen[i]! > GAP) this.started[i] = null;
      if (this.seen[i] === now && this.charge(i, now) === 1 && this.ready(i, now) === 1) fire = i as PowerIndex;
    });
    if (fire !== null) this.fired[fire] = now;
    return fire;
  }

  /** 0..1 through the hold. */
  charge(i: number, now: number) {
    const start = this.started[i];
    if (start === null || start === undefined) return 0;
    const { hold } = this.moves[i]!;
    return hold === 0 ? 1 : Math.min(1, (now - start) / hold);
  }

  /** 0..1 through the recharge. 1 means usable. */
  ready(i: number, now: number) {
    return Math.min(1, (now - this.fired[i]!) / this.moves[i]!.recharge);
  }

  /** A nod is the nose dropping quickly, without the head turning, which also shifts the pitch reading. */
  private nod(head: { pitch: number; yaw: number } | null, now: number) {
    if (!head) { this.poses = []; return false; }
    this.poses.push({ at: now, pitch: head.pitch, yaw: head.yaw });
    this.poses = this.poses.filter((p) => now - p.at <= NOD_WINDOW);
    const yaws = this.poses.map((p) => p.yaw);
    return head.pitch - Math.min(...this.poses.map((p) => p.pitch)) > NOD_DEPTH && Math.max(...yaws) - Math.min(...yaws) < NOD_TURN;
  }
}
