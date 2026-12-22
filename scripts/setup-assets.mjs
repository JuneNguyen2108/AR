// Puts every model and WASM file under public/ so the game runs without internet afterwards.
import { cp, mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const models = join(root, 'public/models');
const mp = 'https://storage.googleapis.com/mediapipe-models';
const downloads = {
  'face_landmarker.task': `${mp}/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
  'gesture_recognizer.task': `${mp}/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task`,
  'pose_landmarker_lite.task': `${mp}/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
};

const exists = (p) => stat(p).then((s) => s.size > 0, () => false);

async function download(name, url) {
  const target = join(models, name);
  if (await exists(target)) return console.log(`have ${name}`);
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  await writeFile(`${target}.part`, Buffer.from(await res.arrayBuffer()));
  await rename(`${target}.part`, target);
  console.log(`downloaded ${name}`);
}

await mkdir(join(models, 'human'), { recursive: true });
const pkgModels = join(root, 'node_modules/@vladmandic/human/models');
await Promise.all([
  ...Object.entries(downloads).map(([n, u]) => download(n, u)),
  cp(join(root, 'node_modules/@mediapipe/tasks-vision/wasm'), join(root, 'public/wasm'), { recursive: true }),
  ...['blazeface', 'faceres'].flatMap((m) =>
    ['json', 'bin'].map((ext) => cp(join(pkgModels, `${m}.${ext}`), join(models, 'human', `${m}.${ext}`)))),
]);
console.log('Assets ready.');
