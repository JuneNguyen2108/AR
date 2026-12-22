import type { Context } from '../core/session';
import { characterById } from '../data/characters';
import { cardArt } from '../ui/card-art';
import { h, loop } from '../ui/dom';
import { faceOnScreen } from '../ui/overlay';
import { identify } from '../vision/identity';
import { PlayerTracker } from '../vision/player-tracker';

const RECHECK_MS = 1000;

/** Phase 1 arena: proves each player is followed correctly. Enemies and powers plug in here next. */
export function arena({ go, session, vision }: Context) {
  const { players } = session;
  const prints = players.map((p) => p.faceprints);
  const tracker = new PlayerTracker(players.length);
  let busy = false, alive = true, nextCheck = 0, turn = 0;

  const video = h('video', { class: 'mirror', muted: true, playsinline: true });
  const tags = players.map((p, i) => {
    const c = characterById(p.characterId!)!;
    return h('div', { class: `tag p${i + 1}`, hidden: true }, cardArt(c), h('b', {}, `P${i + 1} ${c.name}`));
  });
  const status = h('p', { role: 'status' });

  vision.direct?.('stand', players.length);
  void vision.open(video, session.cameraId).catch(() => { if (alive) go('camera'); });
  const stop = loop((now) => {
    const faces = vision.faces();
    const tracked = tracker.update(faces, now);
    tracked.forEach((face, i) => {
      const tag = tags[i]!;
      tag.hidden = !face;
      if (!face) return;
      const s = faceOnScreen(face, video);
      tag.style.transform = `translate(${s.x}px, ${s.y - s.height * 0.75}px) translate(-50%, -100%)`;
    });
    const missing = tracked.flatMap((f, i) => (f ? [] : [`P${i + 1}`]));
    const text = missing.length ? `Looking for ${missing.join(' and ')}` : 'Tracking everyone';
    if (status.textContent !== text) status.textContent = text;
    const face = faces[turn % (faces.length || 1)];
    if (busy || !face || now < nextCheck) return;
    busy = true;
    void vision.embed(face).then((print) => {
      const who = print && identify(print, prints);
      if (alive && typeof who === 'number') tracker.confirm(who, face, performance.now());
    }).catch(console.error).finally(() => {
      busy = false;
      turn++;
      nextCheck = performance.now() + (missing.length ? 150 : RECHECK_MS);
    });
  });

  return {
    el: h('section', { class: 'full' }, video, ...tags,
      h('header', { class: 'bar' },
        h('div', {}, h('h1', { tabindex: '-1' }, 'Tracking test'), status),
        h('p', { class: 'next' }, 'Enemies and powers arrive in the next phase. Move around and check your name follows you.'),
        h('div', { class: 'actions' },
          h('button', { onclick: () => go('select') }, 'Change heroes'),
          h('button', { onclick: () => go('title') }, 'Main menu')))),
    dispose: () => { alive = false; stop(); },
  };
}
