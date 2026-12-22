export type TargetKind = 'walker' | 'drone';
export interface Target { id: number; kind: TargetKind; lane: number; /** 1 = far away, 0 = at the screen. */ depth: number; health: number; age: number; hitAt: number }

const KINDS: Record<TargetKind, { health: number; seconds: number }> = {
  walker: { health: 40, seconds: 11 },
  drone: { health: 20, seconds: 8 },
};
const MAX = 7;

/** Where a target is drawn, as fractions of the battlefield. `size` is its height. */
export function place(t: Pick<Target, 'kind' | 'lane' | 'depth' | 'age'>) {
  const near = (1 - t.depth) ** 1.6;
  const spread = 0.1 + 0.24 * near;
  const size = 0.12 + 0.34 * near;
  const sway = t.kind === 'drone' ? Math.sin(t.age * 2.2 + t.lane) * 0.03 : 0;
  return {
    x: 0.5 + t.lane * spread + sway,
    y: t.kind === 'walker' ? 0.5 + 0.42 * near : 0.27 + 0.08 * near + Math.cos(t.age * 3) * 0.012,
    size: t.kind === 'walker' ? size : size * 0.7,
  };
}

/** Training robots: they approach, take damage and reset. Real waves and health come in a later phase. */
export class Range {
  list: Target[] = [];
  stopped = 0;
  passed = 0;
  private nextId = 1;
  private nextSpawn = 0.8;

  constructor(private random: () => number = Math.random) {}

  /** Returns targets that reached the screen this step. */
  update(dt: number): Target[] {
    this.nextSpawn -= dt;
    if (this.nextSpawn <= 0 && this.list.length < MAX) {
      const kind = this.random() < 0.6 ? 'walker' : 'drone';
      this.list.push({ id: this.nextId++, kind, lane: Math.floor(this.random() * 3) - 1, depth: 1, health: KINDS[kind].health, age: 0, hitAt: -1 });
      this.nextSpawn = 1.5 + this.random();
    }
    for (const t of this.list) { t.age += dt; t.depth -= dt / KINDS[t.kind].seconds; }
    const through = this.list.filter((t) => t.depth <= 0);
    this.passed += through.length;
    this.list = this.list.filter((t) => t.depth > 0);
    return through;
  }

  /** Returns true if this destroyed the target. */
  damage(t: Target, amount: number): boolean {
    if (!this.list.includes(t)) return false;
    t.health -= amount;
    t.hitAt = t.age;
    if (t.health > 0) return false;
    this.list = this.list.filter((o) => o !== t);
    this.stopped++;
    return true;
  }

  /** Closest target to an aim point, in battlefield fractions. */
  nearest(x: number, y: number, reach: number, except: Target[] = []): Target | null {
    let best: Target | null = null, bestD = reach;
    for (const t of this.list) {
      if (except.includes(t)) continue;
      const p = place(t), dist = Math.hypot(p.x - x, p.y - y);
      if (dist < bestD) { best = t; bestD = dist; }
    }
    return best;
  }
}
