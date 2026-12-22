import { describe, expect, it } from 'vitest';
import { Enrolment, STEPS, satisfies } from '../src/vision/enrolment';
import { coverMap, faceFromLandmarks } from '../src/vision/face-metrics';
import { identify } from '../src/vision/identity';
import { PlayerTracker, assignBySide } from '../src/vision/player-tracker';
import { faceAt } from '../src/vision/sim-poses';
import type { FaceObs } from '../src/vision/types';

const face = (o: Partial<{ x: number; h: number; yaw: number; pitch: number }> = {}) =>
  faceAt(o.x ?? 0.5, 0.4, o.h ?? 0.3, o.yaw, o.pitch);

describe('faceFromLandmarks', () => {
  const mesh = (noseX: number, noseY: number) => {
    const p = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
    p[1] = { x: noseX, y: noseY, z: 0 }; p[10] = { x: 0.5, y: 0.3, z: 0 }; p[152] = { x: 0.5, y: 0.7, z: 0 };
    p[234] = { x: 0.4, y: 0.5, z: 0 }; p[454] = { x: 0.6, y: 0.5, z: 0 };
    return p;
  };
  it('reads head turns and tilts from the nose', () => {
    expect(faceFromLandmarks(mesh(0.5, 0.5), 1)!.yaw).toBeCloseTo(0);
    expect(faceFromLandmarks(mesh(0.55, 0.5), 1)!.yaw).toBeCloseTo(0.5);
    expect(faceFromLandmarks(mesh(0.5, 0.42), 1)!.pitch).toBeCloseTo(0.3);
  });
  it('gives upright head axes for a level face', () => {
    const f = faceFromLandmarks(mesh(0.5, 0.5), 1)!;
    expect(f.right).toEqual([1, 0, 0]);
    expect(f.up[1]).toBeCloseTo(-1);
  });
  it('rejects an incomplete mesh', () => expect(faceFromLandmarks([], 1)).toBeNull());
});

describe('coverMap', () => {
  it('mirrors horizontally', () => {
    const m = coverMap(1280, 720, 1280, 720);
    expect(m(0.25, 0.5)).toMatchObject({ x: 960, y: 360 });
  });
  it('accounts for the cropped sides on a narrow screen', () => {
    const m = coverMap(1280, 720, 720, 720);
    expect(m(0.5, 0.5).x).toBe(360);
    expect(m(1, 0).x).toBe(-280);
  });
});

describe('Enrolment', () => {
  const pose: Record<(typeof STEPS)[number], FaceObs> = {
    front: face(), left: face({ yaw: 0.5 }), right: face({ yaw: -0.5 }),
    up: face({ pitch: 0.4 }), down: face({ pitch: 0.65 }), near: face({ h: 0.45 }), far: face({ h: 0.15 }),
  };
  it('needs each pose held before it completes', () => {
    const e = new Enrolment();
    let t = 0;
    for (const s of STEPS) {
      expect(e.step).toBe(s);
      expect(e.update(pose[s], t)).toBe(0);
      expect(e.update(pose[s], t + 350)).toBeCloseTo(0.5);
      expect(e.update(pose[s], t + 700)).toBe(1);
      e.accept([1], pose[s]);
      t += 1000;
    }
    expect(e.step).toBeNull();
    expect(e.samples).toHaveLength(7);
  });
  it('restarts the hold when the face is lost', () => {
    const e = new Enrolment();
    e.update(face(), 0);
    e.update(null, 400);
    expect(e.update(face(), 800)).toBe(0);
  });
  it('never skips the front pose', () => {
    const e = new Enrolment();
    e.skip();
    expect(e.step).toBe('front');
  });
  it('keeps every pose distinct', () => {
    const base = { pitch: 0.52, size: 0.3 };
    for (const a of STEPS) for (const b of STEPS)
      if (a !== b && a !== 'front' && b !== 'front') expect(satisfies(a, pose[b], base), `${b} passed as ${a}`).toBe(false);
  });
});

describe('identify', () => {
  const p1 = [[1, 0, 0]], p2 = [[0, 1, 0]];
  it('picks the matching player', () => {
    expect(identify([0.9, 0.1, 0], [p1, p2])).toBe(0);
    expect(identify([0.1, 0.9, 0], [p1, p2])).toBe(1);
  });
  it('refuses strangers and near-ties', () => {
    expect(identify([0, 0, 1], [p1, p2])).toBeNull();
    expect(identify([1, 1, 0], [p1, p2])).toBeNull();
  });
});

describe('PlayerTracker', () => {
  it('follows players when detection order swaps', () => {
    const t = new PlayerTracker(2);
    t.confirm(0, face({ x: 0.3 }), 0);
    t.confirm(1, face({ x: 0.7 }), 0);
    const [a, b] = t.update([face({ x: 0.68 }), face({ x: 0.32 })], 30);
    expect(a!.box.x).toBeLessThan(b!.box.x);
  });
  it('drops a player who leaves and does not hand them the other face', () => {
    const t = new PlayerTracker(2);
    t.confirm(0, face({ x: 0.2, h: 0.15 }), 0);
    t.confirm(1, face({ x: 0.8, h: 0.15 }), 0);
    const [a, b] = t.update([face({ x: 0.8, h: 0.15 })], 1500);
    expect(a).toBeNull();
    expect(b).not.toBeNull();
  });
  it('lets a face match take over a wrongly followed face', () => {
    const t = new PlayerTracker(2);
    t.confirm(0, face({ x: 0.3 }), 0);
    t.confirm(1, face({ x: 0.3 }), 10);
    const [a, b] = t.update([face({ x: 0.3 })], 20);
    expect(a).toBeNull();
    expect(b).not.toBeNull();
  });
});

describe('assignBySide', () => {
  const screenLeft = face({ x: 0.75 }), screenRight = face({ x: 0.25 });
  it('puts player 1 on the left of the mirrored picture', () =>
    expect(assignBySide([screenRight, screenLeft], [null, null])).toEqual([[0, screenLeft], [1, screenRight]]));
  it('uses the side of the picture when only one of two players is visible', () =>
    expect(assignBySide([screenRight], [null, null])).toEqual([[1, screenRight]]));
  it('gives a returning player the free face, wherever they stand', () =>
    expect(assignBySide([screenRight, screenLeft], [screenRight, null])).toEqual([[1, screenLeft]]));
  it('accepts any position for a single player', () =>
    expect(assignBySide([screenRight], [null])).toEqual([[0, screenRight]]));
});
