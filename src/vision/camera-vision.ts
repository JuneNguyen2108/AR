import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { faceFromLandmarks } from './face-metrics';
import type { Embedding, FaceObs, Vision } from './types';
import type { Human } from '@vladmandic/human';

type Box = FaceObs['box'];
const MAX_FACES = 2;
/** How much wider than the face each zoomed crop is. */
const ZOOM = 1.9;

/**
 * Two stages, because MediaPipe's face model alone loses faces shorter than ~20% of the frame:
 * 1. Human's detector scans the whole frame a few times a second and finds faces at any distance.
 * 2. MediaPipe runs every frame on a zoomed crop around each known face.
 * Measurements: docs/research/01-tracking.md.
 */
export class CameraVision implements Vision {
  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  /** Changes on every open and close, so a late camera permission can tell it is no longer wanted. */
  private session = 0;
  private landmarker: FaceLandmarker | null = null;
  private human: Human | null = null;
  private loading: Promise<void> | null = null;
  private lastTime = -1;
  private lastFaces: FaceObs[] = [];
  private seeds: Box[] = [];
  private scanning = false;
  private nextScan = 0;
  /** Human keeps one shared config, so its calls must never overlap. */
  private queue: Promise<unknown> = Promise.resolve();
  private zoomCanvas = square();
  private embedCanvas = square();

  async open(video: HTMLVideoElement, deviceId?: string) {
    let session = ++this.session;
    const live = this.stream?.getVideoTracks()[0];
    const same = live?.readyState === 'live' && (!deviceId || live.getSettings().deviceId === deviceId);
    if (!same) {
      this.close();
      session = this.session;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...(deviceId && { deviceId: { exact: deviceId } }) },
      });
      if (session !== this.session) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      this.stream = stream;
    }
    this.video = video;
    this.lastTime = -1;
    this.seeds = [];
    this.nextScan = 0;
    video.srcObject = this.stream;
    await video.play();
    return session === this.session;
  }

  load() {
    this.loading ??= this.loadModels().catch((e) => { this.loading = null; throw e; });
    return this.loading;
  }

  private async loadModels() {
    const createLandmarker = async () => {
      const files = await FilesetResolver.forVisionTasks('/wasm');
      const make = (delegate: 'GPU' | 'CPU') => FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: '/models/face_landmarker.task', delegate },
        runningMode: 'IMAGE', numFaces: 1,
      });
      this.landmarker = await make('GPU').catch(() => make('CPU'));
    };
    const createHuman = async () => {
      const { Human } = await import('@vladmandic/human');
      const human = new Human({
        modelBasePath: '/models/human/', backend: 'webgl', debug: false, cacheSensitivity: 0,
        filter: { enabled: false },
        face: {
          enabled: true, detector: { modelPath: 'blazeface.json', maxDetected: 1, rotation: false },
          mesh: { enabled: false }, iris: { enabled: false }, emotion: { enabled: false },
          description: { enabled: true, modelPath: 'faceres.json' },
        },
        body: { enabled: false }, hand: { enabled: false }, object: { enabled: false }, gesture: { enabled: false },
      });
      await human.load();
      this.human = human;
    };
    await Promise.all([createLandmarker(), createHuman()]);
    // The first run of each model compiles GPU code and can take seconds. Do it here, not mid-registration.
    this.landmarker!.detect(this.zoomCanvas);
    await this.runHuman(this.embedCanvas, false);
  }

  faces() {
    const v = this.video;
    if (!v || !this.landmarker || v.readyState < 2 || v.currentTime === this.lastTime) return this.lastFaces;
    this.lastTime = v.currentTime;
    const found: FaceObs[] = [];
    for (const box of [...this.lastFaces.map((f) => f.box), ...this.seeds]) {
      if (found.length === MAX_FACES) break;
      if (found.some((f) => overlaps(f.box, box))) continue;
      const face = this.track(v, box);
      if (face && !found.some((f) => overlaps(f.box, face.box))) found.push(face);
    }
    this.seeds = [];
    this.lastFaces = found.sort((a, b) => b.box.h - a.box.h);
    void this.scan(v);
    return this.lastFaces;
  }

  /** Copies a square around `box` into `canvas` and returns that square in camera pixels. */
  private zoom(v: HTMLVideoElement, box: Box, canvas: HTMLCanvasElement, zoom: number) {
    const W = v.videoWidth, H = v.videoHeight;
    const side = Math.max(box.w * W, box.h * H) * zoom;
    const x = (box.x + box.w / 2) * W - side / 2, y = (box.y + box.h / 2) * H - side / 2;
    const g = canvas.getContext('2d')!;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(v, x, y, side, side, 0, 0, canvas.width, canvas.height);
    return { x, y, side, W, H };
  }

  private track(v: HTMLVideoElement, box: Box): FaceObs | null {
    const r = this.zoom(v, box, this.zoomCanvas, ZOOM);
    const points = this.landmarker!.detect(this.zoomCanvas).faceLandmarks[0];
    return points
      ? faceFromLandmarks(points.map((p) => ({ x: (r.x + p.x * r.side) / r.W, y: (r.y + p.y * r.side) / r.H })))
      : null;
  }

  private async scan(v: HTMLVideoElement) {
    const now = performance.now();
    if (this.scanning || now < this.nextScan || this.lastFaces.length === MAX_FACES) return;
    this.scanning = true;
    try {
      const result = await this.runHuman(v, false);
      if (v === this.video) this.seeds = result.face.map(({ boxRaw: [x, y, w, h] }) => ({ x, y, w, h }));
    } catch (e) {
      console.error(e);
    } finally {
      this.scanning = false;
      this.nextScan = performance.now() + (this.lastFaces.length ? 600 : 200);
    }
  }

  private runHuman(input: HTMLVideoElement | HTMLCanvasElement, describe: boolean) {
    const job = this.queue.then(() => this.human!.detect(input, {
      face: { detector: { maxDetected: describe ? 1 : 4 }, description: { enabled: describe } },
    }));
    this.queue = job.catch(() => {});
    return job;
  }

  async embed(face: FaceObs): Promise<Embedding | null> {
    if (!this.video || !this.human) return null;
    this.zoom(this.video, face.box, this.embedCanvas, 1.7);
    return (await this.runHuman(this.embedCanvas, true)).face[0]?.embedding ?? null;
  }

  close() {
    this.session++;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video = null;
    this.lastFaces = [];
  }
}

const square = () => Object.assign(document.createElement('canvas'), { width: 256, height: 256 });

/** Same face if the centres are closer than half a face. */
const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x + a.w / 2 - b.x - b.w / 2) < Math.max(a.w, b.w) / 2 &&
  Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < Math.max(a.h, b.h) / 2;

export async function listCameras() {
  return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
}

export function cameraErrorText(e: unknown): string {
  switch (e instanceof DOMException ? e.name : '') {
    case 'NotAllowedError': return 'Camera access is blocked. Click the camera icon in the address bar, allow it, then try again.';
    case 'NotFoundError': return 'No camera found. Plug one in, then try again.';
    case 'NotReadableError': return 'Another app is using this camera. Close it, then try again.';
    case 'OverconstrainedError': return 'That camera is no longer available. Choose another one.';
    default: return `The camera could not start (${e instanceof Error ? e.message : String(e)}).`;
  }
}
