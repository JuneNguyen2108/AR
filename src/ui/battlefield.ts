import { el } from './svg';

/** Backdrop for the battlefield. Lane lines match `place()` in src/game/targets.ts. */
export const battlefield = () => {
  const block = (x: number, w: number, h: number, fill: string) => `<path fill="${fill}" d="M${x} 566V${566 - h}h${w}V566z"/>`;
  const far = [[0, 150, 190], [150, 90, 260], [250, 130, 150], [390, 80, 300], [480, 120, 200], [1000, 110, 230], [1120, 80, 330], [1210, 140, 170], [1360, 90, 280], [1460, 140, 210]];
  const near = [[0, 210, 110], [220, 130, 170], [360, 170, 90], [1070, 160, 100], [1240, 140, 190], [1390, 210, 120]];
  const windows = near.flatMap(([x, w, h]) => Array.from({ length: Math.floor(w! / 34) }, (_, i) =>
    (i * 7 + x!) % 3 ? '' : `<path fill="#ffce7a" d="M${x! + 14 + i * 34} ${566 - h! + 22}h12v18h-12z"/>`)).join('');
  const edge = (k: number) => `M${800 + k * 133} 564 ${800 + k * 617} 1200`;
  return el(`<svg viewBox="0 0 1600 1200" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#17263f"/><stop offset=".62" stop-color="#8a4a5c"/><stop offset="1" stop-color="#f39a56"/></linearGradient>
    <linearGradient id="road" x2="0" y2="1"><stop stop-color="#5a4a50"/><stop offset="1" stop-color="#23262e"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0h1600v570H0z"/><circle cx="800" cy="520" r="120" fill="#ffd694"/>
    ${far.map(([x, w, h]) => block(x!, w!, h!, '#5b3a52')).join('')}${near.map(([x, w, h]) => block(x!, w!, h!, '#2a2438')).join('')}${windows}
    <path fill="#352f38" d="M0 562h1600v638H0z"/><path fill="url(#road)" d="M${800 - 200} 564h400l726 636H-126z"/>
    <path stroke="#f6ecd8" stroke-width="7" fill="none" d="${edge(-1.5)}${edge(1.5)}"/>
    <path stroke="#f6ecd8" stroke-width="5" stroke-dasharray="34 26" opacity=".7" fill="none" d="${edge(-0.5)}${edge(0.5)}"/></svg>`);
};
