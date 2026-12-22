/** One detected face. Coordinates are fractions of the camera frame, NOT mirrored. */
export interface FaceObs {
  box: { x: number; y: number; w: number; h: number };
  /** Nose offset from face centre, about -1..1. Positive = the person turned to their own left. */
  yaw: number;
  /** Nose height between forehead (0) and chin (1). Lower = looking up. */
  pitch: number;
  /** Midpoint between the eyes. */
  eyes: Point;
  /** Head axes in unmirrored camera space (x right, y down, z away from the camera), unit length. */
  right: Vec3;
  up: Vec3;
}

export interface Point { x: number; y: number }
export type Vec3 = [number, number, number];
/** Index 0 is the person's own left side, 1 their right. */
export type Pair<T> = [T, T];

export type HandShape = 'open' | 'fist' | 'other';
export interface Hand { shape: HandShape; palm: Point; /** Index fingertip. */ tip: Point }

/** One player's upper body. Points are fractions of the unmirrored frame; null when not clearly visible. */
export interface Body {
  shoulders: Pair<Point | null>;
  elbows: Pair<Point | null>;
  wrists: Pair<Point | null>;
  /** Tip of the index finger, from the body model. Works even when the hand model fails. */
  fingers: Pair<Point | null>;
  hands: Pair<Hand | null>;
}

export type Embedding = number[];

export interface Vision {
  /**
   * Opens the camera into `video`. Pass undefined for the default camera.
   * Resolves false if `close` or a newer `open` happened while waiting; the caller should then do nothing.
   */
  open(video: HTMLVideoElement, deviceId?: string): Promise<boolean>;
  /** Loads tracking models. Safe to call repeatedly. */
  load(): Promise<void>;
  /** Every face in the current frame, largest first. */
  faces(): FaceObs[];
  /** Numeric signature of one face, or null if the crop was unusable. */
  embed(face: FaceObs): Promise<Embedding | null>;
  /** Loads hand and body models. Safe to call repeatedly. */
  loadBody(): Promise<void>;
  /**
   * Body of each given player, in the same order. Null for players without a face or a visible body.
   * `hands` are only filled for players with `wantHands`, because the hand model is slow.
   */
  bodies(faces: (FaceObs | null)[], wantHands: boolean[]): (Body | null)[];
  close(): void;
  /** Simulator only: tells the fake players what the screen is asking for. */
  direct?(cue: string, faces: number): void;
  /** Simulator only: puts a fake player into a pose from sim-poses.ts. */
  pose?(player: number, name: string): void;
}

export const centre = (f: FaceObs) => ({ x: f.box.x + f.box.w / 2, y: f.box.y + f.box.h / 2 });
