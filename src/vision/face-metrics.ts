import type { FaceObs, Vec3 } from './types';

interface Point3 { x: number; y: number; z: number }

// MediaPipe face mesh indices.
const NOSE = 1, FOREHEAD = 10, CHIN = 152, CHEEK_A = 234, CHEEK_B = 454, EYE_A = 33, EYE_B = 263;

/**
 * Points are frame fractions, with z in frame widths (negative is nearer the camera).
 * `aspect` is frame width divided by height.
 */
export function faceFromLandmarks(points: Point3[], aspect: number): FaceObs | null {
  const nose = points[NOSE], top = points[FOREHEAD], chin = points[CHIN];
  const a = points[CHEEK_A], b = points[CHEEK_B], ea = points[EYE_A], eb = points[EYE_B];
  if (!nose || !top || !chin || !a || !b || !ea || !eb) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  const half = Math.abs(b.x - a.x) / 2 || 1e-6;
  const axis = (from: Point3, to: Point3): Vec3 => {
    const v: Vec3 = [(to.x - from.x) * aspect, to.y - from.y, (to.z - from.z) * aspect];
    const n = Math.hypot(...v) || 1;
    return [v[0] / n, v[1] / n, v[2] / n];
  };
  return {
    box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 },
    yaw: Math.max(-1, Math.min(1, (nose.x - (a.x + b.x) / 2) / half)),
    pitch: (nose.y - top.y) / (chin.y - top.y || 1e-6),
    eyes: { x: (ea.x + eb.x) / 2, y: (ea.y + eb.y) / 2 },
    right: axis(a, b),
    up: axis(chin, top),
  };
}

/** Maps camera fractions to pixels in a mirrored, `object-fit: cover` video element. */
export function coverMap(videoW: number, videoH: number, elW: number, elH: number) {
  const scale = Math.max(elW / videoW, elH / videoH);
  const w = videoW * scale, h = videoH * scale;
  const offX = (elW - w) / 2, offY = (elH - h) / 2;
  return (x: number, y: number) => ({ x: offX + (1 - x) * w, y: offY + y * h, h });
}
