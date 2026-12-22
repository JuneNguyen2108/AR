import * as THREE from 'three';

/** A point on a curved form. `turn` runs -PI..PI (0 = front), `lift` runs -1 (bottom) to 1 (top). */
export type Form = (turn: number, lift: number) => THREE.Vector3;

/** Panel cut from a form: for each height, the left and right limits, raised above the surface by `raise`. */
export function panel(form: Form, material: THREE.Material, o: {
  lift: [number, number]; edge: (t: number) => [number, number]; raise: number; rows?: number; cols?: number;
}) {
  const rows = o.rows ?? 24, cols = o.cols ?? 28;
  const pos: number[] = [], index: number[] = [];
  const mid = form(0, 0).setX(0).setZ(0);
  // Outer skin, with one extra ring folded back to the surface so the panel looks thick.
  for (let r = -1; r <= rows + 1; r++) for (let c = -1; c <= cols + 1; c++) {
    const fold = r < 0 || r > rows || c < 0 || c > cols;
    const t = THREE.MathUtils.clamp(r / rows, 0, 1), s = THREE.MathUtils.clamp(c / cols, 0, 1);
    const lift = THREE.MathUtils.lerp(o.lift[0], o.lift[1], t), [a, b] = o.edge(t);
    const p = form(THREE.MathUtils.lerp(a, b, s), lift);
    const out = new THREE.Vector3(p.x, (p.y - mid.y) * 0.4, p.z).normalize();
    p.addScaledVector(out, fold ? -0.02 : o.raise);
    pos.push(p.x, p.y, p.z);
  }
  const w = cols + 3;
  for (let r = 0; r < rows + 2; r++) for (let c = 0; c < w - 1; c++) {
    const i = r * w + c;
    index.push(i, i + 1, i + w, i + 1, i + w + 1, i + w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

export const metal = (color: string, roughness = 0.34) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness, side: THREE.DoubleSide });
export const glow = (color: string, strength = 1) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide });
