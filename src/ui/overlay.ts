import { coverMap } from '../vision/face-metrics';
import type { FaceObs } from '../vision/types';

/** Where a face lands on screen, in pixels of the video element. */
export function faceOnScreen(face: FaceObs, video: HTMLVideoElement) {
  const map = coverMap(video.videoWidth || 1280, video.videoHeight || 720, video.clientWidth, video.clientHeight);
  const { x, y, w, h } = face.box;
  const c = map(x + w / 2, y + h / 2);
  return { x: c.x, y: c.y, height: h * c.h, frameHeight: c.h };
}
