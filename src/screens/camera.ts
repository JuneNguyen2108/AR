import type { Context } from '../core/session';
import { h, loop } from '../ui/dom';
import { cameraErrorText, listCameras } from '../vision/camera-vision';

export function camera({ go, session, vision }: Context) {
  const video = h('video', { class: 'mirror', muted: true, playsinline: true });
  const status = h('p', { class: 'status', role: 'status' });
  const picker = h('select', { id: 'cam', onchange: () => { session.cameraId = picker.value; void open(); } });
  const next = h('button', { class: 'primary', disabled: true, onclick: () => go('register') }, 'Register faces');
  const retry = h('button', { hidden: true, onclick: () => void open() }, 'Try again');
  let alive = true, loaded = false, warmed = false;

  async function open() {
    next.disabled = true;
    loaded = false;
    retry.hidden = true;
    warmed = false;
    status.textContent = 'Starting camera…';
    try {
      await vision.open(video, session.cameraId);
      if (!alive) return;
      const cams = await listCameras();
      const active = (video.srcObject as MediaStream).getVideoTracks()[0]?.getSettings().deviceId;
      picker.replaceChildren(...cams.map((c, i) =>
        h('option', { value: c.deviceId, selected: c.deviceId === active }, c.label || `Camera ${i + 1}`)));
      picker.disabled = cams.length < 2;
    } catch (e) {
      if (!alive) return;
      status.textContent = cameraErrorText(e);
      session.cameraId = undefined;
      retry.hidden = false;
      return;
    }
    status.textContent = 'Loading face tracking…';
    try {
      await vision.load();
      if (!alive) return;
      loaded = true;
    } catch (e) {
      console.error(e);
      status.textContent = 'Face tracking did not load. Run "npm run setup" in the project folder, then try again.';
      retry.hidden = false;
    }
  }
  void open();

  // Live check, and it runs every model once on a real face so registration starts instantly.
  const stop = loop(() => {
    if (!loaded) return;
    const faces = vision.faces();
    if (faces[0] && !warmed) {
      warmed = true;
      void vision.embed(faces[0]).catch(console.error).finally(() => { next.disabled = false; });
    }
    const text = !faces.length ? 'Looking for a face. Step in front of the camera.'
      : `Ready. ${faces.length === 1 ? '1 face' : '2 faces'} in view.`;
    if (status.textContent !== text) status.textContent = text;
  });

  return {
    el: h('section', { class: 'split' },
      h('div', { class: 'stage' }, video),
      h('div', { class: 'panel' },
        h('h1', { tabindex: '-1' }, 'Set up your camera'),
        h('label', { for: 'cam' }, 'Camera'), picker,
        h('ul', { class: 'tips' },
          h('li', {}, 'Put the camera at chest to eye height.'),
          h('li', {}, 'Face a light. Avoid a bright window behind you.'),
          h('li', {}, 'Clear about 2 metres of space to step back.')),
        status,
        h('div', { class: 'actions' }, h('button', { onclick: () => go('title') }, 'Back'), retry, next))),
    dispose: () => { alive = false; stop(); },
  };
}
