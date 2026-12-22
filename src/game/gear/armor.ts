import * as THREE from 'three';
import { glow, metal, panel, type Form } from './shell';

/**
 * Original powered armor: a graphite shell with copper plates and warm white lights.
 * Units are face heights (forehead to chin). Everything faces +z.
 */
const HOT = '#fff1cf';

const head: Form = (turn, lift) => {
  const y = lift * 0.8, low = Math.max(0, -lift), high = Math.max(0, lift);
  const ring = Math.sqrt(Math.max(0, 1 - Math.abs(lift) ** 3.2));
  const jaw = 1 - 0.3 * low ** 1.4 - 0.1 * high;
  const x = Math.sin(turn) * 0.56 * ring * jaw;
  const front = Math.cos(turn);
  // A flatter, slightly wedge-shaped front reads as plate, not as a ball.
  const z = (front > 0 ? front ** 0.72 * 0.6 : front * 0.66) * ring * (front > 0 ? 1 - 0.1 * low : 1);
  return new THREE.Vector3(x, y, z);
};

export function helmet() {
  const g = new THREE.Group();
  const shell = metal('#33373c'), copper = metal('#c8693a', 0.28), dark = metal('#121417', 0.6), light = glow(HOT, 1.3);
  const around = (a: number) => (): [number, number] => [-a, a];
  g.add(panel(head, shell, { lift: [-0.94, 0.995], edge: around(Math.PI), raise: 0, rows: 40, cols: 64 }));
  // Face plate: narrow chin, wide cheeks, pointed brow. The dark copy behind it draws the seam.
  const mask = (t: number) => 0.42 + 0.5 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) - Math.max(0, t - 0.72) * 1.9;
  g.add(panel(head, dark, { lift: [-0.88, 0.63], edge: (t) => [-mask(t) - 0.07, mask(t) + 0.07], raise: 0.012 }));
  g.add(panel(head, copper, { lift: [-0.85, 0.58], edge: (t) => [-mask(t), mask(t)], raise: 0.045 }));
  for (const s of [-1, 1]) {
    const side = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
    // Three-segment light over each eye, stepping up towards the temple.
    for (let k = 0; k < 3; k++) {
      const a = 0.16 + k * 0.2, y = 0.035 + k * 0.045;
      g.add(panel(head, dark, { lift: [y - 0.035, y + 0.1], edge: () => side(a - 0.02, a + 0.19), raise: 0.05, rows: 4, cols: 6 }));
      g.add(panel(head, light, { lift: [y, y + 0.065], edge: () => side(a, a + 0.165), raise: 0.056, rows: 3, cols: 6 }));
    }
    // Cheek vents and jaw guard.
    for (let k = 0; k < 3; k++) {
      const y = -0.3 - k * 0.13;
      g.add(panel(head, dark, { lift: [y, y + 0.055], edge: () => side(0.4 - k * 0.05, 0.72 - k * 0.09), raise: 0.05, rows: 3, cols: 6 }));
    }
    g.add(panel(head, copper, { lift: [-0.62, 0.02], edge: (t) => side(1.08 + 0.16 * (1 - t), 1.42), raise: 0.04, rows: 10, cols: 8 }));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.09, 6), shell);
    disc.rotation.z = Math.PI / 2; disc.position.set(s * 0.57, 0.06, -0.06);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 24), light);
    core.rotation.z = Math.PI / 2; core.position.set(s * 0.58, 0.06, -0.06);
    g.add(disc, core);
    // Twin ridges over the crown.
    g.add(panel(head, copper, { lift: [0.66, 0.985], edge: () => side(0.16, 0.42), raise: 0.05, rows: 10, cols: 5 }));
  }
  g.add(panel(head, dark, { lift: [-0.56, -0.5], edge: around(0.27), raise: 0.052, rows: 2, cols: 10 }));
  return g;
}

const torso: Form = (turn, lift) => {
  const taper = 1 - 0.26 * Math.max(0, -lift) ** 1.2 - 0.12 * Math.max(0, lift) ** 3;
  return new THREE.Vector3(Math.sin(turn) * 1.02 * taper, lift * 1.12, Math.cos(turn) * 0.55 * taper);
};

/** Chest plate. Scaled by shoulder width; origin is the breastbone. */
export function chest() {
  const g = new THREE.Group();
  const shell = metal('#33373c'), copper = metal('#c8693a', 0.28), dark = metal('#121417', 0.6);
  g.add(panel(torso, shell, { lift: [-1, 0.86], edge: (t) => { const a = 1.5 - Math.max(0, t - 0.78) * 1.2; return [-a, a]; }, raise: 0, cols: 40 }));
  for (const s of [-1, 1]) {
    const side = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
    g.add(panel(torso, copper, { lift: [0.02, 0.76], edge: (t) => side(0.3 + 0.24 * Math.abs(t - 0.45), 1.22 - 0.2 * t), raise: 0.06 }));
    for (let k = 0; k < 3; k++)
      g.add(panel(torso, k % 2 ? shell : copper, { lift: [-0.36 - k * 0.22, -0.18 - k * 0.22], edge: () => side(0.1, 0.8 - k * 0.12), raise: 0.05, rows: 4, cols: 12 }));
  }
  // Core: a horizontal diamond, not a round lamp.
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.12, 4), dark);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 4), glow(HOT, 1.3));
  for (const m of [ring, core]) { m.rotation.x = Math.PI / 2; m.scale.x = 1.35; m.position.set(0, 0.34, 0.6); g.add(m); }
  return g;
}

/** Arm plate along +y from 0 to 1, radius in face heights. `fore` adds the cuff and launcher rail. */
export function arm(fore: boolean) {
  const g = new THREE.Group();
  const shell = metal('#33373c'), copper = metal('#c8693a', 0.28), dark = metal('#121417', 0.6);
  const tube = (r0: number, r1: number, y0: number, y1: number, m: THREE.Material, sides = 8) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, sides), m);
    mesh.position.y = (y0 + y1) / 2; mesh.rotation.y = Math.PI / sides; g.add(mesh);
  };
  if (fore) {
    tube(0.27, 0.3, 0.06, 0.42, shell); tube(0.315, 0.27, 0.42, 0.5, dark);
    tube(0.31, 0.23, 0.48, 0.9, copper); tube(0.25, 0.25, 0.9, 1, dark);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.14), shell);
    rail.position.set(0, 0.62, 0.27); g.add(rail);
    for (const x of [-0.05, 0.05]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.03), glow('#ffb35c')); t.position.set(x, 0.64, 0.35); g.add(t); }
  } else {
    tube(0.3, 0.32, 0.1, 0.55, shell); tube(0.33, 0.28, 0.52, 0.86, copper); tube(0.24, 0.24, 0.86, 1, dark);
  }
  return g;
}

export function shoulder() {
  const g = new THREE.Group();
  const cap = (r: number, m: THREE.Material, y: number, cut: number) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, cut), m);
    mesh.position.y = y; g.add(mesh);
  };
  cap(0.5, metal('#33373c'), -0.14, 1.75); cap(0.47, metal('#c8693a', 0.28), -0.02, 1.15);
  return g;
}

export function palmLight() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 10, 6), metal('#33373c'));
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), glow(HOT, 1.4));
  core.position.z = 0.02; g.add(ring, core);
  return g;
}
