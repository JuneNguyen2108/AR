import { newPlayers, type Context } from '../core/session';
import { h } from '../ui/dom';

export function title({ go, session }: Context) {
  const start = (count: 1 | 2) => () => { session.players = newPlayers(count); go('camera'); };
  return { el: h('section', { class: 'title' },
    h('div', { class: 'title-copy' },
      h('h1', { tabindex: '-1' }, 'AR Hero Defense'),
      h('p', {}, 'They are coming for your screen. Stand up, pick a hero and hold them off with your hands.'),
      h('h2', {}, 'How many players?'),
      h('div', { class: 'count' },
        h('button', { class: 'count-btn p1', onclick: start(1) }, h('b', {}, '1'), 'player'),
        h('button', { class: 'count-btn p2', onclick: start(2) }, h('b', {}, '2'), 'players'))),
    h('div', { class: 'title-burst', 'aria-hidden': 'true' })) };
}
