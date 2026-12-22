import type { Context } from '../core/session';
import { characterById } from '../data/characters';
import { MOVES, MoveReader, needsHands, readSignals, type Signals } from '../game/moves';
import { Hero, Stage } from '../game/stage';
import { battlefield } from '../ui/battlefield';
import { h, loop } from '../ui/dom';
import { faceOnScreen } from '../ui/overlay';
import { identify } from '../vision/identity';
import { PlayerTracker, assignBySide } from '../vision/player-tracker';
import type { Body } from '../vision/types';

const RECHECK_MS = 1000;
/** Simulator: hold these keys to strike a pose. First row player 1, second row player 2. */
const SIM_KEYS = ['123', '789'];
const SIM_POSES: Record<string, string[]> = { cyclops: ['temple', 'temples', 'nod'], 'iron-man': ['palm', 'ribs', 'forearm'] };

/** Training range: gear, powers and robots. Waves, health and winning come in a later phase. */
export function arena({ go, session, vision }: Context) {
  const { players } = session;
  const prints = players.map((p) => p.faceprints);
  const tracker = new PlayerTracker(players.length);
  let busy = false, alive = true, nextCheck = 0, turn = 0, armed = false, debug = false;

  const video = h('video', { class: 'mirror', muted: true, playsinline: true });
  const canvas = h('canvas', { class: 'stage-canvas' });
  const field = h('div', { class: 'panel field' });
  field.append(battlefield());
  const lines = h('canvas', { class: 'stage-canvas', hidden: true });
  const stage = new Stage(canvas);
  const heroes = players.map((p) => {
    const hero = new Hero(p.characterId!, new MoveReader(MOVES[p.characterId!]!));
    stage.add(hero);
    return hero;
  });
  const wantHands = players.map((p) => needsHands(p.characterId!));
  const score = h('p', { class: 'score' });
  const status = h('p', { class: 'arena-status', role: 'status' }, 'Loading powers…');
  const huds = players.map((p, i) => {
    const c = characterById(p.characterId!)!;
    const bars = c.powers.map((pw) => h('li', {}, h('b', {}, pw.name), h('span', {}, pw.move)));
    return { el: h('div', { class: `hud p${i + 1}` }, h('h2', {}, `P${i + 1} ${c.name}`), h('ol', {}, ...bars)), bars };
  });

  /** Shows where a hero who aims with their head is looking. */
  const sights = players.map((_, i) => h('div', { class: `sight p${i + 1}`, hidden: true }));

  const key = (down: boolean) => (e: KeyboardEvent) => {
    if (e.repeat) return;
    if (down && e.key.toLowerCase() === 'd') { debug = !debug; lines.hidden = !debug; }
    SIM_KEYS.forEach((row, i) => {
      const k = row.indexOf(e.key);
      if (k >= 0 && players[i]) vision.pose?.(i, down ? SIM_POSES[players[i]!.characterId!]![k]! : 'rest');
    });
  };
  const onDown = key(true), onUp = key(false);
  addEventListener('keydown', onDown);
  addEventListener('keyup', onUp);

  vision.direct?.('stand', players.length);
  void vision.open(video, session.cameraId).catch(() => { if (alive) go('camera'); });
  vision.loadBody().then(() => { armed = true; }, (e) => {
    console.error(e);
    status.textContent = 'Powers did not load. Run "npm run setup" in the project folder, then start again.';
  });

  const stop = loop((now) => {
    stage.resize(video, field);
    const faces = vision.faces();
    let tracked = tracker.update(faces, now);
    if (session.skipFaces && tracked.includes(null)) {
      const found = assignBySide(faces, tracked);
      found.forEach(([i, face]) => tracker.confirm(i, face, now));
      if (found.length) tracked = tracker.update(faces, now);
    }
    const bodies = armed ? vision.bodies(tracked, wantHands) : [];
    const aspect = (video.videoWidth || 1280) / (video.videoHeight || 720);
    const all: Signals[] = [];
    tracked.forEach((face, i) => {
      const hero = heroes[i]!, body = bodies[i] ?? null;
      const signals = all[i] = face ? readSignals(face, body, aspect) : { temple: [false, false], palm: [false, false], forearm: [false, false], ribs: false };
      hero.follow(face, body, signals, stage, now);
      const power = armed ? hero.reader.update(signals, face, now) : null;
      if (power !== null) stage.fire(hero, power, signals);
      const sight = sights[i]!, aim = hero.id === 'cyclops' && armed ? hero.anchors?.aim : null;
      sight.hidden = !aim;
      if (aim) sight.style.translate = `${aim.x}px ${stage.height - aim.y}px`;
      huds[i]!.bars.forEach((li, k) => {
        const ready = hero.reader.ready(k, now), charge = hero.reader.charge(k, now);
        li.style.setProperty('--ready', String(ready));
        li.className = ready < 1 ? 'waiting' : charge > 0 ? 'charging' : '';
      });
    });
    stage.frame(now);
    const { stopped, passed } = stage.range;
    const tally = `Stopped ${stopped}   Got past ${passed}`;
    if (score.textContent !== tally) score.textContent = tally;
    if (debug) drawDebug(lines, video, tracked, bodies, all);

    const missing = tracked.flatMap((f, i) => (f ? [] : [`P${i + 1}`]));
    if (armed) {
      const text = missing.length ? `Looking for ${missing.join(' and ')}` : '';
      if (status.textContent !== text) status.textContent = text;
    }
    const face = faces[turn % (faces.length || 1)];
    // With one player and one face there is nobody to confuse them with, so skip the cost.
    if (session.skipFaces || busy || !face || now < nextCheck || (players.length === 1 && !missing.length)) return;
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
    el: h('section', { class: `full arena n${players.length}` },
      h('header', { class: 'arena-top' },
        h('div', {}, h('h1', { tabindex: '-1' }, 'Training range'), score),
        status,
        h('div', { class: 'actions' },
          h('button', { onclick: () => go('select') }, 'Change heroes'),
          h('button', { onclick: () => go('title') }, 'Main menu'))),
      h('div', { class: 'views' }, field,
        h('div', { class: 'panel' }, video, lines), ...sights, canvas,
        h('p', { class: 'panel-name' }, 'Battlefield'), h('p', { class: 'panel-name' }, players.length > 1 ? 'Your team, live' : 'You, live')),
      h('div', { class: 'huds' }, ...huds.map((x) => x.el))),
    dispose: () => {
      alive = false;
      stop();
      stage.dispose();
      removeEventListener('keydown', onDown);
      removeEventListener('keyup', onUp);
    },
  };
}

/** Press D: shows what the camera reads, for tuning gestures. */
function drawDebug(c: HTMLCanvasElement, video: HTMLVideoElement, faces: ReturnType<PlayerTracker['update']>, bodies: (Body | null)[], signals: Signals[]) {
  c.width = video.clientWidth;
  c.height = video.clientHeight;
  const g = c.getContext('2d')!;
  g.lineWidth = 4; g.font = '700 20px Archivo'; g.strokeStyle = g.fillStyle = '#fff';
  faces.forEach((face, i) => {
    if (!face) return;
    const f = faceOnScreen(face, video), at = (p: { x: number; y: number }) => faceOnScreen({ ...face, box: { ...p, w: 0, h: 0 } }, video);
    g.strokeRect(f.x - f.height * 0.38, f.y - f.height / 2, f.height * 0.76, f.height);
    const b = bodies[i], s = signals[i]!;
    for (const k of [0, 1] as const) {
      g.beginPath();
      for (const p of [b?.shoulders[k], b?.elbows[k], b?.wrists[k], b?.fingers[k]]) if (p) { const q = at(p); g.lineTo(q.x, q.y); g.moveTo(q.x, q.y); }
      g.stroke();
      const hand = b?.hands[k];
      if (hand) { const q = at(hand.palm); g.fillText(hand.shape, q.x + 14, q.y); }
    }
    const on = [s.temple.some(Boolean) && 'temple', s.palm.some(Boolean) && 'palm', s.forearm.some(Boolean) && 'forearm', s.ribs && 'ribs'].filter(Boolean);
    g.fillText(`P${i + 1} size ${face.box.h.toFixed(2)} yaw ${face.yaw.toFixed(2)} pitch ${face.pitch.toFixed(2)} ${on.join(' ')}`, f.x - 150, f.y + f.height * 0.85);
  });
}
