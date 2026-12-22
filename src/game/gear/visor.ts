import * as THREE from 'three';
import { glow, metal, panel, type Form } from './shell';

/**
 * Original beam visor: a steel frame around two angled amber lenses that meet at a notch.
 * Units are face heights; origin is between the eyes, facing +z.
 */
const band: Form = (turn, lift) =>
  new THREE.Vector3(Math.sin(turn) * 0.47, lift * 0.2, Math.cos(turn) * 0.56 - 0.44);

export function visor() {
  const g = new THREE.Group();
  const steel = metal('#5a656e', 0.3), dark = metal('#15181b', 0.5), lens = glow('#ff8a1f', 1.25);
  g.add(panel(band, dark, { lift: [-0.62, 0.72], edge: () => [-1.62, 1.62], raise: 0, cols: 60, rows: 8 }));
  for (const s of [-1, 1]) {
    const side = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
    g.add(panel(band, lens, { lift: [-0.34, 0.34], edge: (t) => side(0.07 + 0.1 * t, 0.98 - 0.22 * (1 - t)), raise: 0.03, rows: 6 }));
    g.add(panel(band, steel, { lift: [0.38, 0.95], edge: (t) => side(0.03 + 0.12 * t, 1.3 - 0.35 * t), raise: 0.06, rows: 6 }));
    g.add(panel(band, steel, { lift: [-0.72, -0.4], edge: (t) => side(0.2 - 0.1 * t, 0.95 + 0.2 * t), raise: 0.05, rows: 6 }));
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.1, 6), steel);
    pod.rotation.z = Math.PI / 2; pod.position.set(s * 0.5, 0.02, -0.42);
    const key = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 20), lens);
    key.rotation.z = Math.PI / 2; key.position.set(s * 0.51, 0.02, -0.42);
    g.add(pod, key);
  }
  return g;
}

/** Invisible head that hides the far side of gear when the player turns. */
export function headMask() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ colorWrite: false }));
  m.scale.set(0.4, 0.72, 0.5); m.position.set(0, -0.12, -0.52); m.renderOrder = -1;
  return m;
}
