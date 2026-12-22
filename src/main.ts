import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/archivo/latin-500.css';
import '@fontsource/archivo/latin-700.css';
import './ui/style.css';
import { guard, type Context, type Screen, type ScreenName, type Session } from './core/session';
import { arena } from './screens/arena';
import { camera } from './screens/camera';
import { ready } from './screens/ready';
import { register } from './screens/register';
import { select } from './screens/select';
import { title } from './screens/title';
import { CameraVision } from './vision/camera-vision';
import { SimVision } from './vision/sim-vision';

const screens: Record<ScreenName, (ctx: Context) => Screen> = { title, camera, register, select, ready, arena };
const app = document.querySelector<HTMLElement>('#app')!;
const session: Session = { players: [] };
const sim = new URLSearchParams(location.search).has('sim');
let current: Screen | null = null;

const ctx: Context = {
  session,
  vision: sim ? new SimVision() : new CameraVision(),
  go(target) {
    current?.dispose?.();
    const name = guard(target, session);
    if (name === 'title') ctx.vision.close();
    current = screens[name](ctx);
    current.el.dataset.screen = name;
    app.replaceChildren(current.el);
    current.el.querySelector<HTMLElement>('h1')?.focus();
  },
};
ctx.go('title');
