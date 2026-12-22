/** Target spots for the stand-back check, as fractions of the screen. Player 1 is on the left. */
export const SPOTS: Record<number, { x: number; y: number }[]> = {
  1: [{ x: 0.5, y: 0.4 }],
  2: [{ x: 0.25, y: 0.4 }, { x: 0.75, y: 0.4 }],
};
/** Face height as a fraction of the camera frame. Roughly 1.3 to 2.8 m on a typical webcam. */
export const FAR = 0.08, NEAR = 0.2;

export type SpotState = 'empty' | 'off-spot' | 'too-close' | 'too-far' | 'placed';

export function spotState(face: { x: number; y: number; size: number } | null, spot: { x: number; y: number }): SpotState {
  if (!face) return 'empty';
  if (face.size > NEAR) return 'too-close';
  if (face.size < FAR) return 'too-far';
  return Math.abs(face.x - spot.x) < 0.045 && Math.abs(face.y - spot.y) < 0.08 ? 'placed' : 'off-spot';
}
