import type { FaceObs } from './types';

interface Point { x: number; y: number }

// MediaPipe face mesh indices.
const NOSE = 1, FOREHEAD = 10, CHIN = 152, CHEEK_A = 234, CHEEK_B = 454;

export function faceFromLandmarks(points: Point[]): FaceObs | null {
  const nose = points[NOSE], top = points[FOREHEAD], chin = points[CHIN];
  const a = points[CHEEK_A], b = points[CHEEK_B];
  if (!nose || !top || !chin || !a || !b) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  const half = Math.abs(b.x - a.x) / 2 || 1e-6;
  return {
    box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 },
    yaw: Math.max(-1, Math.min(1, (nose.x - (a.x + b.x) / 2) / half)),
    pitch: (nose.y - top.y) / (chin.y - top.y || 1e-6),
  };
}

/** Maps camera fractions to pixels in a mirrored, `object-fit: cover` video element. */
export function coverMap(videoW: number, videoH: number, elW: number, elH: number) {
  const scale = Math.max(elW / videoW, elH / videoH);
  const w = videoW * scale, h = videoH * scale;
  const offX = (elW - w) / 2, offY = (elH - h) / 2;
  return (x: number, y: number) => ({ x: offX + (1 - x) * w, y: offY + y * h, h });
}
