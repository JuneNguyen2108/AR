/** Original power symbols, one per character: they show the power, not anyone's logo or likeness. */
const dots = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`).join('');
const spokes = (n: number, r1: number, r2: number, cx = 50, cy = 50) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  return `M${(cx + c * r1).toFixed(1)} ${(cy + s * r1).toFixed(1)}L${(cx + c * r2).toFixed(1)} ${(cy + s * r2).toFixed(1)}`;
}).join('');
const path = (d: string) => `<path d="${d}"/>`;
const solid = (d: string) => `<path d="${d}" fill="currentColor"/>`;
const ring = (r: number, cx = 50, cy = 50) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;

const ART: Record<string, string> = {
  'iron-man': dots([[22, 50, 11]]) + solid('M40 42 94 24v52L40 58z') + path('M22 28a22 22 0 0 0 0 44'),
  'captain-america': path('M16 78 42 26 62 70 88 18') + solid('M88 18 72 24l12 12z') + dots([[16, 78, 8], [42, 26, 6], [62, 70, 6]]),
  hawkeye: path('M30 10q44 40 0 80M30 10v80M12 50h72') + solid('M92 50 74 40v20z'),
  'doctor-strange': ring(40) + ring(28) + path('M50 22 74 64H26zM50 78 26 36h48z'),
  'scarlet-witch': solid('M50 8q30 30 14 50 2-14-10-22 0 22-14 28 4-14-6-22-14 30 16 50-46-8-34-44 16-10 34-40z'),
  thor: solid('M58 6 22 56h22l-8 38 42-54H54z'),
  'war-machine': [26, 50, 74].map((y) => solid(`M44 ${y - 8}h30l16 8-16 8H44z`) + path(`M10 ${y}h22`)).join(''),
  thanos: dots([[50, 16, 10], [79, 33, 10], [79, 67, 10], [50, 84, 10], [21, 67, 10], [21, 33, 10]]) + ring(12),
  ultron: path('M50 50 20 22M50 50 80 22M50 50 14 62M50 50 86 62M50 50v36') + dots([[50, 50, 13], [20, 22, 7], [80, 22, 7], [14, 62, 7], [86, 62, 7], [50, 88, 7]]),
  'spider-man': path('M8 92 92 8M8 92 60 6M8 92 94 40M30 55q10 2 15 15M44 32q18 4 24 24M56 14q24 6 30 30'),
  'doctor-doom': ring(38) + path(spokes(12, 38, 47)) + solid('M50 26 60 46h-7l6 28-20-30h8z'),
  'sue-storm': `<g stroke-dasharray="9 7">${ring(40)}</g>` + ring(26) + path('M34 40q6-10 16-10'),
  cyclops: dots([[16, 50, 9]]) + solid('M28 45h66v10H28z') + path('M34 34 90 22M34 66l56 12'),
  magneto: path('M50 50C20 10 6 34 6 50s14 40 44 0c30-40 44-16 44 0s-14 40-44 0M50 8v84'),
  batman: path('M50 94V40') + solid('M50 6 62 34 50 28 38 34z') + path('M50 94q-26 0-26-20M50 94q26 0 26-20'),
  superman: ring(17) + path(spokes(12, 26, 44)),
  'wonder-woman': path('M14 22 70 78M30 10 84 66M86 22 30 78M70 10 16 66'),
  naruto: path('M50 50c0-8 12-8 12 2s-18 16-26 4 2-34 20-32 30 20 24 38-28 26-46 18S10 50 16 34'),
  'son-goku': dots([[26, 50, 16]]) + path('M44 36q26-4 50-18M46 50h48M44 64q26 4 50 18'),
};

export const sigil = (id: string) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${ART[id] ?? ''}</svg>`;
export const hasSigil = (id: string) => id in ART;
