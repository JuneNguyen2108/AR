import type { Embedding, FaceObs } from './types';

export const STEPS = ['front', 'left', 'right', 'up', 'down', 'near', 'far'] as const;
export type Step = (typeof STEPS)[number];

export const STEP_TEXT: Record<Step, string> = {
  front: 'Look straight at the camera',
  left: 'Turn your head to your left',
  right: 'Turn your head to your right',
  up: 'Tilt your chin up',
  down: 'Tilt your chin down',
  near: 'Lean in close',
  far: 'Take a big step back',
};

const HOLD_MS = 700;

interface Baseline { pitch: number; size: number }

/** Does this face satisfy the step? Everything after `front` is relative to that person's own front pose. */
export function satisfies(step: Step, f: FaceObs, base: Baseline | null): boolean {
  const size = f.box.h;
  if (step === 'front') return Math.abs(f.yaw) < 0.18 && size > 0.18 && size < 0.55;
  if (!base) return false;
  switch (step) {
    case 'left': return f.yaw > 0.3;
    case 'right': return f.yaw < -0.3;
    case 'up': return f.pitch < base.pitch - 0.05;
    case 'down': return f.pitch > base.pitch + 0.05;
    case 'near': return size > base.size * 1.3;
    case 'far': return size < base.size * 0.65;
  }
}

/** Walks one player through every pose. The screen feeds it faces; it says when to take a sample. */
export class Enrolment {
  readonly samples: Embedding[] = [];
  readonly results: ('done' | 'skipped')[] = [];
  private base: Baseline | null = null;
  private since: number | null = null;

  get step(): Step | null { return STEPS[this.results.length] ?? null; }

  /** 0..1 hold progress. At 1, take a sample and call `accept`. */
  update(face: FaceObs | null, now: number): number {
    const step = this.step;
    if (!step || !face || !satisfies(step, face, this.base)) { this.since = null; return 0; }
    this.since ??= now;
    return Math.min(1, (now - this.since) / HOLD_MS);
  }

  accept(sample: Embedding, face: FaceObs) {
    if (this.step === 'front') this.base = { pitch: face.pitch, size: face.box.h };
    this.samples.push(sample);
    this.results.push('done');
    this.since = null;
  }

  retry() { this.since = null; }

  /** The front pose is the reference for all others, so it cannot be skipped. */
  skip() {
    if (!this.step || this.step === 'front') return;
    this.results.push('skipped');
    this.since = null;
  }
}
