import { faceAt, poseBody } from './sim-poses';
import type { Body, FaceObs, Vision } from './types';

/** Fake camera and players, opened with ?sim. Lets the whole flow run with no webcam. */
export class SimVision implements Vision {
  private canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 });
  private cue = 'front';
  private count = 1;
  private timer = 0;

  async open(video: HTMLVideoElement) {
    this.close();
    this.timer = window.setInterval(() => this.draw(), 50);
    this.draw();
    video.srcObject = this.canvas.captureStream(20);
    await video.play();
    return true;
  }
  async load() {}
  async loadBody() {}
  private poses = ['rest', 'rest'];
  pose(player: number, name: string) { this.poses[player] = name; }
  bodies(faces: (FaceObs | null)[]): (Body | null)[] {
    return faces.map((f, i) => f && poseBody(this.poses[i]!.replace('nod', 'temple'), f, 1280 / 720));
  }

  close() { clearInterval(this.timer); }
  direct(cue: string, faces: number) { this.cue = cue; this.count = faces; }

  /** Player number sits in the cue as "front:1", so each fake player gets its own signature. */
  async embed(face: FaceObs) {
    const player = this.count === 2 ? (face.box.x > 0.5 ? 0 : 1) : Number(this.cue.split(':')[1] ?? 0);
    return player === 0 ? [1, 0, 0.1] : [0, 1, 0.1];
  }

  faces(): FaceObs[] {
    const step = this.cue.split(':')[0];
    const h = step === 'near' ? 0.5 : step === 'far' ? 0.18 : step === 'stand' ? 0.15 : 0.32;
    const sway = Math.sin(performance.now() / 900) * 0.008;
    // The screen is mirrored, so player 1 (screen left) sits on the right of the raw frame.
    const xs = this.count === 2 ? [0.725, 0.275] : [0.5];
    return xs.map((x, i) => faceAt(x + sway, 0.42, h,
      step === 'left' ? 0.5 : step === 'right' ? -0.5 : step === 'stand' ? Math.sin(performance.now() / 1300) * 0.35 : 0,
      step === 'up' ? 0.4 : step === 'down' || this.poses[i] === 'nod' ? 0.65 : 0.52));
  }

  private limbs(g: CanvasRenderingContext2D, body: Body, h: number) {
    g.strokeStyle = '#4a4339'; g.lineCap = 'round'; g.lineWidth = h * 720 * 0.45;
    for (const s of [0, 1] as const) {
      const pts = [body.shoulders[s]!, body.elbows[s]!, body.wrists[s]!];
      g.beginPath(); pts.forEach((p) => g.lineTo(p.x * 1280, p.y * 720)); g.stroke();
      g.fillStyle = '#c9b79c'; const f = body.fingers[s]!, w = body.wrists[s]!;
      g.beginPath(); g.arc((f.x + w.x) * 640, (f.y + w.y) * 360, h * 720 * 0.28, 0, 7); g.fill();
    }
  }

  private draw() {
    const g = this.canvas.getContext('2d')!;
    g.fillStyle = '#8d8577'; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = '#7b7366'; g.fillRect(0, 520, 1280, 200);
    const faces = this.faces(), bodies = this.bodies(faces);
    for (const [i, f] of faces.entries()) {
      const x = (f.box.x + f.box.w / 2) * 1280, y = (f.box.y + f.box.h / 2) * 720, r = (f.box.h * 720) / 2;
      g.fillStyle = '#4a4339';
      g.beginPath(); g.ellipse(x, y + r * 3.4, r * 1.9, r * 2.2, 0, 0, 7); g.fill();
      g.fillStyle = '#c9b79c';
      g.beginPath(); g.ellipse(x, y, r * 0.75, r, 0, 0, 7); g.fill();
      g.fillStyle = '#4a4339';
      g.beginPath(); g.arc(x + f.yaw * r * 0.7, y + (f.pitch - 0.52) * r * 2, r * 0.12, 0, 7); g.fill();
      this.limbs(g, bodies[i]!, f.box.h);
    }
  }
}
