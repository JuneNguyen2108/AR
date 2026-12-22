import * as THREE from 'three';

const additive = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending } as const;

const beamMaterial = (color: string) => new THREE.ShaderMaterial({
  ...additive, side: THREE.DoubleSide,
  uniforms: { color: { value: new THREE.Color(color) }, time: { value: 0 }, power: { value: 1 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 v; uniform vec3 color; uniform float time, power;
    float n(float x){ return fract(sin(floor(x) * 91.7) * 4375.5); }
    void main(){
      float y = abs(v.y - .5) * 2.;
      float s = v.x * 14. - time * 26.;
      float wob = mix(n(s), n(s + 1.), fract(s)) * .22;
      float core = smoothstep(.3 + wob * .5, .1, y);
      float halo = pow(max(0., 1. - y), 2.2) * (.75 + wob);
      gl_FragColor = vec4(mix(color, vec3(1., .97, .9), core), (core + halo) * power);
    }`,
});

/** A glowing strip between two points. */
export class Beam {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  constructor(color: string) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0, 1, 1], 2));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    this.mesh = new THREE.Mesh(g, beamMaterial(color));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
  }
  set(a: THREE.Vector2, b: THREE.Vector2, widthA: number, widthB: number, time: number, power = 1) {
    const d = b.clone().sub(a).normalize(), n = new THREE.Vector2(-d.y, d.x), p = this.mesh.geometry.attributes.position!;
    const at = (i: number, c: THREE.Vector2, w: number) => p.setXYZ(i, c.x + n.x * w / 2, c.y + n.y * w / 2, 900);
    at(0, a, -widthA); at(1, a, widthA); at(2, b, -widthB); at(3, b, widthB);
    p.needsUpdate = true;
    this.mesh.material.uniforms.time!.value = time;
    this.mesh.material.uniforms.power!.value = power;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

/** Soft round light. */
export class Flare {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  constructor(color: string) {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      ...additive, uniforms: { color: { value: new THREE.Color(color) }, power: { value: 1 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 v; uniform vec3 color; uniform float power;
        void main(){ float d = length(v) * 2.; float a = pow(max(0., 1. - d), 2.5);
          gl_FragColor = vec4(mix(color, vec3(1.), smoothstep(.45, .0, d)), a * power); }`,
    }));
    this.mesh.renderOrder = 11;
  }
  set(p: THREE.Vector2, size: number, power: number) {
    this.mesh.position.set(p.x, p.y, 901);
    this.mesh.scale.setScalar(size);
    this.mesh.material.uniforms.power!.value = power;
    this.mesh.visible = power > 0.01;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

/** One pool for every spark and piece of debris. */
export class Sparks {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private live: { v: THREE.Vector2; life: number; max: number }[];
  private cursor = 0;
  constructor(private count = 900) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('tint', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('info', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    this.live = Array.from({ length: count }, () => ({ v: new THREE.Vector2(), life: 0, max: 1 }));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      ...additive,
      vertexShader: 'attribute vec3 tint; attribute vec2 info; varying vec4 c; void main(){ c = vec4(tint, info.y); gl_PointSize = info.x * info.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(c.rgb, vec3(1.), smoothstep(.5, 0., d)), max(0., 1. - d) * c.a); }',
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 12;
  }
  burst(p: THREE.Vector2, color: string, n: number, speed: number, size: number) {
    const c = new THREE.Color(color), g = this.points.geometry.attributes;
    for (let k = 0; k < n; k++) {
      const i = this.cursor++ % this.count, a = Math.random() * Math.PI * 2, s = speed * (0.25 + Math.random());
      const max = 0.25 + Math.random() * 0.5;
      this.live[i] = { v: new THREE.Vector2(Math.cos(a) * s, Math.sin(a) * s), life: max, max };
      g.position!.setXYZ(i, p.x, p.y, 902);
      g.tint!.setXYZ(i, c.r, c.g, c.b);
      g.info!.setX(i, size * (0.5 + Math.random()));
    }
    g.tint!.needsUpdate = true;
  }
  update(dt: number) {
    const g = this.points.geometry.attributes, pos = g.position!, info = g.info!;
    this.live.forEach((l, i) => {
      if (l.life <= 0) return;
      l.life -= dt; l.v.multiplyScalar(1 - 2.4 * dt); l.v.y -= 320 * dt;
      pos.setXY(i, pos.getX(i) + l.v.x * dt, pos.getY(i) + l.v.y * dt);
      info.setY(i, Math.max(0, l.life / l.max));
    });
    pos.needsUpdate = info.needsUpdate = true;
  }
  dispose() { this.points.geometry.dispose(); this.points.material.dispose(); }
}
