import { describe, expect, it } from 'vitest';
import { spotState } from '../src/core/ready-check';
import { guard, newPlayers } from '../src/core/session';
import { CATEGORIES, CHARACTERS } from '../src/data/characters';
import { hasSigil } from '../src/ui/sigils';

describe('roster', () => {
  it('has the 19 requested characters with unique ids', () => {
    expect(CHARACTERS).toHaveLength(19);
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(19);
  });
  it('gives each character art, a real category and three different moves', () => {
    for (const c of CHARACTERS) {
      expect(hasSigil(c.id), c.id).toBe(true);
      expect(CATEGORIES[c.category]).toBeDefined();
      expect(new Set(c.powers.map((p) => p.move)).size, c.id).toBe(3);
    }
  });
});

describe('guard', () => {
  it('returns players to the first unfinished stage', () => {
    expect(guard('arena', { players: [] })).toBe('title');
    const players = newPlayers(2);
    expect(guard('select', { players })).toBe('register');
    players.forEach((p) => p.faceprints.push([1]));
    expect(guard('ready', { players })).toBe('select');
    players.forEach((p) => { p.characterId = 'thor'; });
    expect(guard('arena', { players })).toBe('arena');
  });
  it('skips every face step when faces are not registered', () => {
    const players = newPlayers(2), s = { players, skipFaces: true };
    expect(guard('select', s)).toBe('select');
    expect(guard('ready', s)).toBe('select');
    players.forEach((p) => { p.characterId = 'cyclops'; });
    expect(guard('ready', s)).toBe('arena');
  });
});

describe('spotState', () => {
  const spot = { x: 0.5, y: 0.4 };
  it.each([
    [null, 'empty'],
    [{ x: 0.5, y: 0.4, size: 0.3 }, 'too-close'],
    [{ x: 0.5, y: 0.4, size: 0.05 }, 'too-far'],
    [{ x: 0.7, y: 0.4, size: 0.14 }, 'off-spot'],
    [{ x: 0.52, y: 0.42, size: 0.14 }, 'placed'],
  ] as const)('%o is %s', (f, want) => expect(spotState(f, spot)).toBe(want));
});
