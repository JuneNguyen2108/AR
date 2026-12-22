import * as THREE from 'three';
import { glow, metal } from './gear/shell';
import type { TargetKind } from './targets';

/** Original training robots, one unit tall, feet at y = 0 (drones are centred). */
export function robot(kind: TargetKind) {
  const g = new THREE.Group();
  const body = metal('#dfe8e4', 0.5), dark = metal('#3c4648', 0.6), eye = glow('#3ff0b8', 1.4);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); g.add(mesh); return mesh;
  };
  if (kind === 'walker') {
    add(new THREE.CylinderGeometry(0.27, 0.2, 0.36, 6), body, 0, 0.62, 0);
    add(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 6), dark, 0, 0.8, 0);
    add(new THREE.ConeGeometry(0.24, 0.17, 6), body, 0, 0.91, 0);
    add(new THREE.BoxGeometry(0.26, 0.06, 0.08), eye, 0, 0.69, 0.23);
    for (const s of [-1, 1]) {
      const leg = add(new THREE.BoxGeometry(0.1, 0.46, 0.13), dark, s * 0.15, 0.24, 0); leg.name = s < 0 ? 'legL' : 'legR';
      add(new THREE.BoxGeometry(0.1, 0.3, 0.12), body, s * 0.35, 0.58, 0.04).rotation.z = s * 0.22;
    }
  } else {
    add(new THREE.SphereGeometry(0.27, 8, 6), body, 0, 0, 0).scale.y = 0.8;
    add(new THREE.CylinderGeometry(0.09, 0.12, 0.08, 16), eye, 0, -0.02, 0.24).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.36, 0.05, 0.08), dark, s * 0.38, 0.08, 0);
      const r = add(new THREE.TorusGeometry(0.2, 0.035, 6, 16), body, s * 0.6, 0.1, 0); r.rotation.x = 1.25;
      add(new THREE.BoxGeometry(0.36, 0.015, 0.04), dark, s * 0.6, 0.1, 0).name = 'blade';
    }
  }
  return g;
}

export function animate(g: THREE.Group, kind: TargetKind, age: number) {
  for (const c of g.children) {
    if (c.name === 'legL' || c.name === 'legR') c.position.z = Math.sin(age * 7 + (c.name === 'legL' ? 0 : Math.PI)) * 0.1, c.position.y = 0.24 + Math.max(0, Math.cos(age * 7 + (c.name === 'legL' ? 0 : Math.PI))) * 0.05;
    if (c.name === 'blade') c.rotation.y = age * 30;
  }
  g.rotation.set(0.12, kind === 'drone' ? Math.sin(age * 2.2) * 0.3 : 0, kind === 'drone' ? Math.cos(age * 2.2) * -0.18 : Math.sin(age * 7) * 0.04);
}
