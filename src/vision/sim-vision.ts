import type { FaceObs, Vision } from './types';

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
    const w = h * 0.42;
    const sway = Math.sin(performance.now() / 900) * 0.008;
    // The screen is mirrored, so player 1 (screen left) sits on the right of the raw frame.
    const xs = this.count === 2 ? [0.725, 0.275] : [0.5];
    return xs.map((x) => ({
      box: { x: x - w / 2 + sway, y: 0.42 - h / 2, w, h },
      yaw: step === 'left' ? 0.5 : step === 'right' ? -0.5 : 0,
      pitch: step === 'up' ? 0.4 : step === 'down' ? 0.65 : 0.52,
    }));
  }

  private draw() {
    const g = this.canvas.getContext('2d')!;
    g.fillStyle = '#8d8577'; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = '#7b7366'; g.fillRect(0, 520, 1280, 200);
    for (const f of this.faces()) {
      const x = (f.box.x + f.box.w / 2) * 1280, y = (f.box.y + f.box.h / 2) * 720, r = (f.box.h * 720) / 2;
      g.fillStyle = '#4a4339';
      g.beginPath(); g.ellipse(x, y + r * 3.4, r * 1.9, r * 2.2, 0, 0, 7); g.fill();
      g.fillStyle = '#c9b79c';
      g.beginPath(); g.ellipse(x, y, r * 0.75, r, 0, 0, 7); g.fill();
      g.fillStyle = '#4a4339';
      g.beginPath(); g.arc(x + f.yaw * r * 0.7, y + (f.pitch - 0.52) * r * 2, r * 0.12, 0, 7); g.fill();
    }
  }
}
