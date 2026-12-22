import { SPOTS, spotState, type SpotState } from '../core/ready-check';
import type { Context } from '../core/session';
import { characterById } from '../data/characters';
import { h, loop } from '../ui/dom';
import { faceOnScreen } from '../ui/overlay';
import { identify } from '../vision/identity';
import type { FaceObs } from '../vision/types';

const HINT: Record<SpotState, string> = {
  empty: 'Step into view', 'off-spot': 'Line your face up with the outline',
  'too-close': 'Step back', 'too-far': 'Come a little closer', placed: 'Hold still, checking…',
};

export function ready({ go, session, vision }: Context) {
  const { players } = session;
  const spots = SPOTS[players.length]!;
  const confirmed = players.map(() => false);
  const tries = players.map(() => 0);
  let busy = false, alive = true, countdownFrom = 0, nextCheck = 0;

  const video = h('video', { class: 'mirror', muted: true, playsinline: true });
  const heading = h('h1', { tabindex: '-1' }, 'Stand back and get in position');
  const count = h('div', { class: 'countdown', role: 'status' });
  const marks = spots.map((s, i) => h('div', { class: `spot p${i + 1}`, style: `left:${s.x * 100}%;top:${s.y * 100}%` }));
  const labels = spots.map((s, i) => {
    const hint = h('span', {});
    const el = h('div', { class: `spot-label p${i + 1}`, style: `left:${s.x * 100}%` },
      h('b', {}, `P${i + 1} ${characterById(players[i]!.characterId!)!.name}`), hint);
    return { el, hint };
  });

  async function check(i: number, face: FaceObs, now: number) {
    busy = true;
    const print = await vision.embed(face).catch((e) => { console.error(e); return null; });
    busy = false;
    nextCheck = now + 400;
    if (!alive || !print) return;
    const who = identify(print, players.map((p) => p.faceprints));
    if (who === i) { confirmed[i] = true; return; }
    tries[i]!++;
    if (who !== null) labels[i]!.hint.textContent = 'You two are swapped. Trade places.';
  }

  vision.direct?.('stand', players.length);
  void vision.open(video, session.cameraId).catch(() => { if (alive) go('camera'); });
  const stop = loop((now) => {
    const seen = vision.faces().map((face) => {
      const s = faceOnScreen(face, video);
      return { face, x: s.x / video.clientWidth, y: s.y / video.clientHeight, size: face.box.h };
    });
    spots.forEach((spot, i) => {
      const mine = seen.filter((f) => players.length === 1 || (f.x < 0.5) === (spot.x < 0.5))
        .sort((a, b) => Math.abs(a.x - spot.x) - Math.abs(b.x - spot.x))[0] ?? null;
      const state = spotState(mine, spot);
      // Leaving the spot cancels the confirmation, so nobody can swap in during the countdown.
      if (confirmed[i] && state !== 'placed' && (!mine || Math.abs(mine.x - spot.x) > 0.09)) confirmed[i] = false;
      marks[i]!.dataset.state = confirmed[i] ? 'confirmed' : state;
      marks[i]!.style.height = `${0.24 * video.clientHeight}px`;
      const hint = labels[i]!.hint;
      if (confirmed[i]) hint.textContent = 'Confirmed';
      else if (state !== 'placed') { hint.textContent = HINT[state]; tries[i] = 0; }
      else {
        if (tries[i]! >= 4) hint.textContent = 'Not recognised. Face the light, or register again.';
        else if (!hint.textContent?.startsWith('You two')) hint.textContent = HINT.placed;
        if (!busy && now > nextCheck && mine) void check(i, mine.face, now);
      }
    });
    if (!confirmed.every(Boolean)) { countdownFrom = 0; count.textContent = ''; return; }
    countdownFrom ||= now;
    const left = 3 - Math.floor((now - countdownFrom) / 1000);
    if (left <= 0) return go('arena');
    if (count.textContent !== String(left)) count.textContent = String(left);
  });

  return {
    el: h('section', { class: 'full' }, video, ...marks, ...labels.map((l) => l.el), count,
      h('header', { class: 'bar' }, heading,
        h('div', { class: 'actions' },
          h('button', { onclick: () => go('register') }, 'Register again'),
          h('button', { onclick: () => go('select') }, 'Change heroes')))),
    dispose: () => { alive = false; stop(); },
  };
}
