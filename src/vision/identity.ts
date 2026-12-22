import type { Embedding } from './types';

/** Measured in docs/research/02-face-identity.md. Re-measure if the embedding model changes. */
export const MIN_SIMILARITY = 0.55;
export const MIN_MARGIN = 0.02;
/** Stricter: used to warn that player 2 is really player 1 again. */
export const SAME_PERSON = 0.65;

export function cosine(a: Embedding, b: Embedding): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!, y = b[i]!;
    dot += x * y; na += x * x; nb += y * y;
  }
  return dot / (Math.sqrt(na * nb) || 1);
}

/** Best match across all angles the player registered. */
export const score = (face: Embedding, samples: Embedding[]) =>
  samples.reduce((best, s) => Math.max(best, cosine(face, s)), 0);

/** Which registered player is this? null when unknown, or too close to call between two players. */
export function identify(face: Embedding, players: Embedding[][]): number | null {
  const ranked = players.map((s, i) => ({ i, v: score(face, s) })).sort((a, b) => b.v - a.v);
  const [best, next] = ranked;
  if (!best || best.v < MIN_SIMILARITY) return null;
  if (next && best.v - next.v < MIN_MARGIN) return null;
  return best.i;
}
