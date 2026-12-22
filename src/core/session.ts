import type { Embedding, Vision } from '../vision/types';

export interface Player { faceprints: Embedding[]; characterId: string | null; versionId?: string }

/** Lives in memory only. Closing the tab forgets every face. */
export interface Session {
  cameraId?: string;
  players: Player[];
  /** Play without face registration: players are told apart by where they stand, player 1 on the left. */
  skipFaces?: boolean;
}

export type ScreenName = 'title' | 'camera' | 'register' | 'select' | 'ready' | 'arena';

export interface Context {
  session: Session;
  vision: Vision;
  go(screen: ScreenName): void;
}
export interface Screen { el: HTMLElement; dispose?(): void }

export const newPlayers = (count: 1 | 2): Player[] =>
  Array.from({ length: count }, () => ({ faceprints: [], characterId: null }));

/** Sends the player to the first unfinished stage, so no screen opens half-prepared. */
export function guard(target: ScreenName, s: Session): ScreenName {
  if (target === 'title') return target;
  if (!s.players.length) return 'title';
  if (target === 'camera' || target === 'register') return target;
  if (!s.skipFaces && s.players.some((p) => !p.faceprints.length)) return 'register';
  if (target === 'select') return target;
  if (s.players.some((p) => !p.characterId)) return 'select';
  // The stand-back check compares faces, so without registration there is nothing to check.
  return target === 'ready' && s.skipFaces ? 'arena' : target;
}
