import type { Context } from '../core/session';
import { h, loop } from '../ui/dom';
import { Enrolment, STEPS, STEP_TEXT } from '../vision/enrolment';
import { SAME_PERSON, score } from '../vision/identity';
import type { FaceObs } from '../vision/types';

const SKIP_AFTER = 8000;

export function register({ go, session, vision }: Context) {
  const { players } = session;
  session.skipFaces = false;
  players.forEach((p) => { p.faceprints = []; });
  let index = 0, enrol = new Enrolment(), busy = false, alive = true, waiting = true, stepStart = 0;

  const video = h('video', { class: 'mirror', muted: true, playsinline: true });
  const heading = h('h1', { tabindex: '-1' });
  const prompt = h('p', { class: 'prompt', role: 'status' });
  const note = h('p', { class: 'status' });
  const list = h('ol', { class: 'steps' }, ...STEPS.map((s) => h('li', {}, STEP_TEXT[s])));
  const ringEl = h('div', { class: 'scan' });
  const begin = h('button', { class: 'primary', onclick: () => { waiting = false; stepStart = performance.now(); note.textContent = ''; render(); } }, 'Start scan');
  const skip = h('button', { hidden: true, onclick: () => { enrol.skip(); advance(); } }, 'Skip this angle');

  function render() {
    const step = enrol.step;
    heading.textContent = players.length === 1 ? 'Register your face' : `Player ${index + 1}, register your face`;
    prompt.textContent = waiting
      ? (players.length === 2 ? `Only player ${index + 1} in view, please. Seven quick poses.` : 'Seven quick poses, about half a minute.')
      : step ? STEP_TEXT[step] : '';
    begin.hidden = !waiting;
    skip.hidden = true;
    ringEl.dataset.step = waiting ? '' : step ?? '';
    [...list.children].forEach((li, i) => {
      li.className = enrol.results[i] ?? (!waiting && i === enrol.results.length ? 'now' : '');
    });
    vision.direct?.(`${waiting ? 'front' : step ?? 'front'}:${index}`, 1);
  }

  function advance() {
    stepStart = performance.now();
    if (enrol.step) return render();
    players[index]!.faceprints = enrol.samples;
    if (++index === players.length) return go('select');
    enrol = new Enrolment();
    waiting = true;
    render();
  }

  async function sample(face: FaceObs) {
    busy = true;
    const print = await vision.embed(face).catch((e) => { console.error(e); return null; });
    busy = false;
    if (!alive) return;
    if (!print) { enrol.retry(); note.textContent = 'That one was blurry. Hold still and try again.'; return; }
    const others = players.slice(0, index).map((p) => p.faceprints);
    if (enrol.step === 'front' && others.some((s) => score(print, s) > SAME_PERSON)) {
      enrol.retry();
      note.textContent = 'This looks like player 1. Swap places so player 2 is in view.';
      return;
    }
    note.textContent = '';
    enrol.accept(print, face);
    advance();
  }

  render();
  void vision.open(video, session.cameraId).catch(() => { if (alive) go('camera'); });
  const stop = loop((now) => {
    if (busy || waiting) return;
    const faces = vision.faces();
    if (faces.length > 1) {
      note.textContent = 'Two faces in view. Ask the other person to step aside.';
      ringEl.style.setProperty('--p', '0');
      enrol.update(null, now);
      return;
    }
    const face = faces[0] ?? null;
    if (!face) note.textContent = 'No face found. Move into view.';
    else if (note.textContent?.match(/^(No face|Two faces)/)) note.textContent = '';
    const progress = enrol.update(face, now);
    ringEl.style.setProperty('--p', String(progress));
    skip.hidden = enrol.step === 'front' || now - stepStart < SKIP_AFTER;
    if (progress === 1 && face) void sample(face);
  });

  return {
    el: h('section', { class: 'split' },
      h('div', { class: 'stage' }, video, ringEl),
      h('div', { class: 'panel' }, heading, prompt, list, note,
        h('p', { class: 'small' }, 'Face data stays in this tab and is erased when you close it.'),
        h('div', { class: 'actions' }, h('button', { onclick: () => go('camera') }, 'Back'), skip, begin))),
    dispose: () => { alive = false; stop(); },
  };
}
