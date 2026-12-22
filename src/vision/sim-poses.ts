import type { Body, FaceObs, Hand, HandShape, Pair, Point } from './types';

/** Arm positions in face heights from the face centre, for the person's left and right arm. x points outwards. */
interface Arm { elbow: Pair<number>; wrist: Pair<number>; finger: Pair<number>; shape: HandShape }

const REST: Arm = { elbow: [1.35, 2.7], wrist: [1.4, 4], finger: [1.4, 4.4], shape: 'other' };
const TEMPLE: Arm = { elbow: [1.9, 1.5], wrist: [0.9, 0.55], finger: [0.45, -0.05], shape: 'other' };
const PALM: Arm = { elbow: [1.7, 2.1], wrist: [2, 0.9], finger: [2.05, 0.35], shape: 'open' };
const RIBS: Arm = { elbow: [1.95, 2.3], wrist: [1.05, 2.6], finger: [0.8, 2.6], shape: 'fist' };
const FOREARM: Arm = { elbow: [1.7, 1.9], wrist: [1.6, 0.6], finger: [1.6, 0.25], shape: 'fist' };

export const POSES: Record<string, Pair<Arm>> = {
  rest: [REST, REST],
  temple: [REST, TEMPLE],
  temples: [TEMPLE, TEMPLE],
  palm: [REST, PALM],
  ribs: [RIBS, RIBS],
  forearm: [REST, FOREARM],
};

/** A synthetic body for tests and the simulator. */
export function poseBody(name: string, face: FaceObs, aspect: number): Body {
  const arms = POSES[name] ?? POSES.rest!;
  const h = face.box.h, cx = face.box.x + face.box.w / 2, cy = face.box.y + h / 2;
  // The person's left side is at larger x in the unmirrored frame.
  const at = (side: number, [x, y]: Pair<number>): Point => ({ x: cx + ((side === 0 ? 1 : -1) * x * h) / aspect, y: cy + y * h });
  const pair = <T>(fn: (side: 0 | 1) => T): Pair<T> => [fn(0), fn(1)];
  return {
    shoulders: pair((s) => at(s, [1.05, 1.2])),
    elbows: pair((s) => at(s, arms[s].elbow)),
    wrists: pair((s) => at(s, arms[s].wrist)),
    fingers: pair((s) => at(s, arms[s].finger)),
    hands: pair((s): Hand => ({ shape: arms[s].shape, palm: at(s, arms[s].wrist), tip: at(s, arms[s].finger) })),
  };
}

/** A synthetic face. Yaw and pitch use the same scale as FaceObs. */
export function faceAt(x: number, y: number, h: number, yaw = 0, pitch = 0.52): FaceObs {
  const w = (h * 0.75) / (1280 / 720), turn = yaw * 0.9, tilt = (pitch - 0.52) * 2;
  return {
    box: { x: x - w / 2, y: y - h / 2, w, h }, yaw, pitch,
    eyes: { x: x + yaw * w * 0.25, y: y - h * 0.12 + tilt * h * 0.1 },
    right: [Math.cos(turn), 0, Math.sin(turn)], up: [0, -Math.cos(tilt), -Math.sin(tilt)],
  };
}
