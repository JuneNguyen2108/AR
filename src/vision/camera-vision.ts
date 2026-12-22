import { FaceLandmarker, FilesetResolver, GestureRecognizer, PoseLandmarker } from '@mediapipe/tasks-vision';
import { faceFromLandmarks } from './face-metrics';
import type { Body, Embedding, FaceObs, Hand, HandShape, Pair, Point, Vision } from './types';
import type { Human } from '@vladmandic/human';

type Box = FaceObs['box'];
/** Player index, and which part to read next. */
type Job = [number, 'body' | 0 | 1];
const MAX_FACES = 2;
/** How much wider than the face each zoomed crop is. */
const ZOOM = 1.9;
/** Body crop: this many face heights square, starting this far above the face centre. */
const BODY_SIDE = 8, BODY_ABOVE = 2.4;
/** Hand crop, in face heights. */
const HAND_SIDE = 1.9;
const SHAPES: Record<string, HandShape> = { Open_Palm: 'open', Closed_Fist: 'fist' };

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
  private poseModel: PoseLandmarker | null = null;
  private gesture: GestureRecognizer | null = null;
  private loadingBody: Promise<void> | null = null;
  private lastBodies: (Body | null)[] = [];
  private bodyTime = -1;
  private jobs: Job[] = [];
  /** Face and body models take turns between screen refreshes, so the picture never waits for both. */
  private bodyDue = false;
  private bodyTick = false;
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

  loadBody() {
    this.loadingBody ??= this.loadBodyModels().catch((e) => { this.loadingBody = null; throw e; });
    return this.loadingBody;
  }

  private async loadBodyModels() {
    const files = await FilesetResolver.forVisionTasks('/wasm');
    const gpuOrCpu = <T>(make: (delegate: 'GPU' | 'CPU') => Promise<T>) => make('GPU').catch(() => make('CPU'));
    const pose = await gpuOrCpu((delegate) => PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate }, runningMode: 'IMAGE', numPoses: 1,
    }));
    const gesture = await gpuOrCpu((delegate) => GestureRecognizer.createFromOptions(files, {
      baseOptions: { modelAssetPath: '/models/gesture_recognizer.task', delegate }, runningMode: 'IMAGE', numHands: 1,
    }));
    pose.detect(this.zoomCanvas);
    gesture.recognize(this.zoomCanvas);
    this.poseModel = pose;
    this.gesture = gesture;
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
    this.bodyTick = this.bodyDue;
    this.bodyDue = false;
    if (this.bodyTick) return this.lastFaces;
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
    g.fillStyle = '#000';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(v, x, y, side, side, 0, 0, canvas.width, canvas.height);
    return { x, y, side, W, H };
  }

  private track(v: HTMLVideoElement, box: Box): FaceObs | null {
    const r = this.zoom(v, box, this.zoomCanvas, ZOOM);
    const points = this.landmarker!.detect(this.zoomCanvas).faceLandmarks[0];
    return points
      ? faceFromLandmarks(points.map((p) => ({
          x: (r.x + p.x * r.side) / r.W, y: (r.y + p.y * r.side) / r.H, z: (p.z * r.side) / r.W,
        })), r.W / r.H)
      : null;
  }

  /**
   * Each player's body is found inside a crop below their own face, so arms cannot be assigned to the wrong person.
   * Each call runs at most one model (a body or one hand), taking turns, to keep the picture smooth.
   */
  bodies(faces: (FaceObs | null)[], wantHands: boolean[]): (Body | null)[] {
    const v = this.video;
    if (this.lastBodies.length !== faces.length) { this.lastBodies = faces.map(() => null); this.jobs = []; }
    faces.forEach((f, i) => { if (!f) this.lastBodies[i] = null; });
    if (!v || !this.poseModel || !this.gesture || v.currentTime === this.bodyTime) return this.lastBodies;
    if (!this.bodyTick) { this.bodyDue = true; return this.lastBodies; }
    this.bodyTime = v.currentTime;
    if (!this.jobs.length) this.jobs = faces.flatMap((_, i): Job[] => [[i, 'body'], ...(wantHands[i] ? [[i, 0], [i, 1]] as Job[] : [])]);
    while (this.jobs.length) {
      const [i, part] = this.jobs.shift()!;
      const face = faces[i], body = this.lastBodies[i];
      if (!face) continue;
      if (part === 'body') {
        const next = this.readBody(v, face);
        // Keep the last hand reading until this hand gets its own turn.
        if (next && body) next.hands = body.hands;
        this.lastBodies[i] = next;
        break;
      }
      if (!body) continue;
      const wrist = body.wrists[part], finger = body.fingers[part], shoulder = body.shoulders[part];
      // Hands hanging down never matter, so skip them and use this frame for something else.
      if (!wrist || !finger || (shoulder && wrist.y > shoulder.y + 2 * face.box.h)) { body.hands[part] = null; continue; }
      body.hands[part] = this.readHand(v, face, { x: (wrist.x + finger.x) / 2, y: (wrist.y + finger.y) / 2 });
      break;
    }
    return this.lastBodies;
  }

  private readBody(v: HTMLVideoElement, face: FaceObs): Body | null {
    const h = face.box.h, aspect = v.videoWidth / v.videoHeight;
    const cx = face.box.x + face.box.w / 2, cy = face.box.y + h / 2;
    const r = this.zoom(v, squareBox(cx, cy + (BODY_SIDE / 2 - BODY_ABOVE) * h, BODY_SIDE * h, aspect), this.zoomCanvas, 1);
    const marks = this.poseModel!.detect(this.zoomCanvas).landmarks[0];
    if (!marks) return null;
    const at = (i: number): Point => ({ x: (r.x + marks[i]!.x * r.side) / r.W, y: (r.y + marks[i]!.y * r.side) / r.H });
    const nose = at(0);
    // Someone else's body in the crop.
    if (Math.hypot((nose.x - cx) * aspect, nose.y - cy) > h * 0.8) return null;
    // The body model invents positions for joints outside the picture, so those are dropped.
    const pair = (left: number): Pair<Point | null> => [left, left + 1].map((i) => {
      const p = at(i);
      return (marks[i]!.visibility ?? 1) > 0.5 && p.x > 0 && p.x < 1 && p.y > 0 && p.y < 0.99 ? p : null;
    }) as Pair<Point | null>;
    return { shoulders: pair(11), elbows: pair(13), wrists: pair(15), fingers: pair(19), hands: [null, null] };
  }

  private readHand(v: HTMLVideoElement, face: FaceObs, middle: Point): Hand | null {
    const c = this.zoom(v, squareBox(middle.x, middle.y, HAND_SIDE * face.box.h, v.videoWidth / v.videoHeight), this.zoomCanvas, 1);
    const found = this.gesture!.recognize(this.zoomCanvas);
    const points = found.landmarks[0];
    if (!points) return null;
    const at = (x: number, y: number): Point => ({ x: (c.x + x * c.side) / c.W, y: (c.y + y * c.side) / c.H });
    const palm = [0, 5, 17].reduce((sum, i) => ({ x: sum.x + points[i]!.x / 3, y: sum.y + points[i]!.y / 3 }), { x: 0, y: 0 });
    const top = found.gestures[0]?.[0];
    return {
      shape: (top && top.score > 0.5 && SHAPES[top.categoryName]) || (fingersOut(points) ? 'open' : 'other'),
      palm: at(palm.x, palm.y), tip: at(points[8]!.x, points[8]!.y),
    };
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
    this.lastBodies = [];
  }
}

/** Backup for the gesture model, which is unsure about some open palms: all four fingers are straight. */
const fingersOut = (p: Point[]) => {
  const far = (i: number) => Math.hypot(p[i]!.x - p[0]!.x, p[i]!.y - p[0]!.y);
  return [8, 12, 16, 20].every((tip) => far(tip) > far(tip - 2) * 1.15);
};

/** A box that is square in pixels: `side` is a fraction of the frame height. */
const squareBox = (x: number, y: number, side: number, aspect: number): Box => ({ x: x - side / aspect / 2, y: y - side / 2, w: side / aspect, h: side });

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
