/** One Euro filter: steady when still, quick when moving. */
export class Smooth {
  private value: number[] | null = null;
  private speed = 0;
  private at = 0;

  constructor(private minCutoff = 2.2, private beta = 0.02) {}

  next(target: number[], now: number): number[] {
    const dt = Math.min(0.1, (now - this.at) / 1000);
    this.at = now;
    if (!this.value || dt <= 0) return (this.value = [...target]);
    const prev = this.value;
    const alpha = (cutoff: number) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));
    const raw = Math.hypot(...target.map((t, i) => t - prev[i]!)) / dt;
    this.speed += alpha(1) * (raw - this.speed);
    const a = alpha(this.minCutoff + this.beta * this.speed);
    return (this.value = prev.map((p, i) => p + a * (target[i]! - p)));
  }
  reset() { this.value = null; }
}
