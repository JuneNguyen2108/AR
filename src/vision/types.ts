/** One detected face. Coordinates are fractions of the camera frame, NOT mirrored. */
export interface FaceObs {
  box: { x: number; y: number; w: number; h: number };
  /** Nose offset from face centre, about -1..1. Positive = the person turned to their own left. */
  yaw: number;
  /** Nose height between forehead (0) and chin (1). Lower = looking up. */
  pitch: number;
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
  close(): void;
  /** Simulator only: tells the fake players what the screen is asking for. */
  direct?(cue: string, faces: number): void;
}

export const centre = (f: FaceObs) => ({ x: f.box.x + f.box.w / 2, y: f.box.y + f.box.h / 2 });
