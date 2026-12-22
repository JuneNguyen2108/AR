import { centre, type FaceObs } from './types';

const LOST_MS = 1000;

/**
 * Follows each player between identity checks by nearest movement, which is cheap enough
 * for every frame. `confirm` corrects it whenever a slower face match comes back.
 */
export class PlayerTracker {
  private last: ({ face: FaceObs; at: number } | null)[];

  constructor(count: number) { this.last = Array(count).fill(null); }

  confirm(player: number, face: FaceObs, now: number) {
    this.last.forEach((l, i) => {
      if (i !== player && l && dist(l.face, face) < face.box.w / 2) this.last[i] = null;
    });
    this.last[player] = { face, at: now };
  }

  /** Players missing for over a second return null and need `confirm` again. */
  update(faces: FaceObs[], now: number): (FaceObs | null)[] {
    const pairs = this.last.flatMap((l, player) =>
      l ? faces.map((face) => ({ player, face, d: dist(l.face, face) })) : [])
      .filter((p) => p.d < p.face.box.h * 1.5)
      .sort((a, b) => a.d - b.d);
    const usedPlayers = new Set<number>(), usedFaces = new Set<FaceObs>();
    for (const { player, face } of pairs) {
      if (usedPlayers.has(player) || usedFaces.has(face)) continue;
      usedPlayers.add(player); usedFaces.add(face);
      this.last[player] = { face, at: now };
    }
    return this.last.map((l, i) => {
      if (l && now - l.at > LOST_MS) this.last[i] = null;
      return this.last[i]?.face ?? null;
    });
  }
}

const dist = (a: FaceObs, b: FaceObs) => {
  const p = centre(a), q = centre(b);
  return Math.hypot(p.x - q.x, p.y - q.y);
};
