import { describe, expect, it } from 'vitest';
import { MOVES, MoveReader, readSignals } from '../src/game/moves';
import { Range, place } from '../src/game/targets';
import { faceAt, poseBody } from '../src/vision/sim-poses';

const ASPECT = 16 / 9;
const signals = (pose: string, h = 0.13) => { const f = faceAt(0.5, 0.4, h); return readSignals(f, poseBody(pose, f, ASPECT), ASPECT); };

/** Holds a pose for `ms` at 30 fps and lists every power fired. */
function hold(hero: string, pose: string, ms: number, reader = new MoveReader(MOVES[hero]!), from = 0) {
  const fired: number[] = [];
  for (let t = from; t <= from + ms; t += 33) { const p = reader.update(signals(pose), { pitch: 0.52, yaw: 0 }, t); if (p !== null) fired.push(p); }
  return fired;
}

describe('moves', () => {
  it.each([
    ['cyclops', 'temple', 0], ['cyclops', 'temples', 1],
    ['iron-man', 'palm', 0], ['iron-man', 'ribs', 1], ['iron-man', 'forearm', 2],
  ])('%s: %s fires only power %i', (hero, pose, power) => {
    expect(new Set(hold(hero, pose, 1300))).toEqual(new Set([power]));
  });
  it('does nothing at rest or without a body', () => {
    for (const hero of Object.keys(MOVES)) expect(hold(hero, 'rest', 3000)).toEqual([]);
    expect(readSignals(faceAt(0.5, 0.4, 0.13), null, ASPECT).ribs).toBe(false);
  });
  it('reads the same pose near and far', () => {
    for (const h of [0.08, 0.13, 0.2]) {
      expect(signals('temple', h).temple).toEqual([false, true]);
      expect(signals('ribs', h).ribs).toBe(true);
    }
  });
  it('waits for the recharge', () => {
    const r = new MoveReader(MOVES['iron-man']!);
    expect(hold('iron-man', 'palm', 700, r)).toEqual([0]);
    expect(hold('iron-man', 'palm', 400, r, 733)).toEqual([0]);
  });
  it('needs a nod with a hand at the temple for the ricochet', () => {
    const r = new MoveReader(MOVES.cyclops!);
    hold('cyclops', 'temple', 600, r);
    expect(r.update(signals('temple'), { pitch: 0.6, yaw: 0 }, 640)).toBe(2);
    const turning = new MoveReader(MOVES.cyclops!);
    turning.update(signals('temple'), { pitch: 0.45, yaw: 0 }, 0);
    expect(turning.update(signals('temple'), { pitch: 0.55, yaw: 0.6 }, 100)).toBeNull();
    const idle = new MoveReader(MOVES.cyclops!);
    idle.update(signals('rest'), { pitch: 0.52, yaw: 0 }, 0);
    expect(idle.update(signals('rest'), { pitch: 0.62, yaw: 0 }, 100)).toBeNull();
  });
  it('keeps a charge through one dropped frame but not a real break', () => {
    const r = new MoveReader(MOVES['iron-man']!);
    r.update(signals('ribs'), { pitch: 0.52, yaw: 0 }, 0);
    r.update(signals('rest'), { pitch: 0.52, yaw: 0 }, 500);
    expect(r.charge(1, 500)).toBe(0);
    r.update(signals('ribs'), { pitch: 0.52, yaw: 0 }, 600);
    r.update(signals('rest'), { pitch: 0.52, yaw: 0 }, 700);
    expect(r.charge(1, 700)).toBeCloseTo(0.1);
  });
});

describe('Range', () => {
  const run = (r: Range, s: number) => { for (let t = 0; t < s; t += 0.05) r.update(0.05); };
  it('sends targets that grow as they approach and count when they pass', () => {
    const r = new Range(() => 0.5);
    run(r, 1);
    const t = r.list[0]!, far = place(t).size;
    run(r, 5);
    expect(place(t).size).toBeGreaterThan(far);
    run(r, 8);
    expect(r.passed).toBeGreaterThan(0);
  });
  it('counts a destroyed target once', () => {
    const r = new Range(() => 0.5);
    run(r, 1);
    const t = r.list[0]!;
    expect(r.damage(t, 10)).toBe(false);
    expect(r.damage(t, 100)).toBe(true);
    expect(r.damage(t, 100)).toBe(false);
    expect(r.stopped).toBe(1);
  });
  it('aims at the nearest target in reach only', () => {
    const r = new Range(() => 0.5);
    run(r, 1);
    const t = r.list[0]!, p = place(t);
    expect(r.nearest(p.x + 0.05, p.y, 0.2)).toBe(t);
    expect(r.nearest(p.x + 0.5, p.y, 0.2)).toBeNull();
  });
});
