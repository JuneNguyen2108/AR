import type { Context } from '../core/session';
import { CATEGORIES, CHARACTERS, type CategoryId, type Character } from '../data/characters';
import { isPlayable } from '../game/moves';
import { cardArt } from '../ui/card-art';
import { h } from '../ui/dom';

export function select({ go, session, vision }: Context) {
  // Loads during this still screen, so the arena starts sooner. The arena reports any failure.
  void vision.loadBody().catch(() => {});
  const { players } = session;
  players.forEach((p) => { p.characterId = null; p.versionId = undefined; });
  let version: string | undefined;
  let turn = 0, filter: CategoryId | 'all' = 'all', focus: Character = CHARACTERS[0]!;

  const heading = h('h1', { tabindex: '-1' });
  const tabs = h('nav', { class: 'tabs', 'aria-label': 'Categories' });
  const library = h('div', { class: 'library' });
  const detail = h('aside', { class: 'detail' });
  const ownerOf = (id: string) => players.findIndex((p) => p.characterId === id);

  const card = (c: Character) => {
    const owner = ownerOf(c.id);
    return h('button', {
      class: `card${c === focus ? ' focus' : ''}${isPlayable(c.id) ? '' : ' later'}`, 'data-id': c.id, 'aria-pressed': String(c === focus),
      onclick: () => { focus = c; version = undefined; render(c.id); },
    }, cardArt(c), h('span', { class: 'card-name' }, c.name),
      !isPlayable(c.id) && h('span', { class: 'badge soon' }, 'Later'),
      owner >= 0 && h('span', { class: `badge p${owner + 1}` }, `P${owner + 1}`));
  };

  function lock() {
    players[turn]!.characterId = focus.id;
    players[turn]!.versionId = version ?? focus.versions?.find((v) => v.ready)?.id;
    version = undefined;
    if (++turn === players.length) return go('ready');
    focus = CHARACTERS.find((c) => ownerOf(c.id) < 0 && isPlayable(c.id)) ?? focus;
    render();
  }

  function undo() {
    if (turn === 0) return go(session.skipFaces ? 'camera' : 'register');
    players[--turn]!.characterId = null;
    render();
  }

  function render(refocus?: string) {
    heading.textContent = players.length === 1 ? 'Choose your hero' : `Player ${turn + 1}, choose your hero`;
    el.dataset.turn = String(turn + 1);
    const scroll = library.scrollTop;
    tabs.replaceChildren(...(['all', ...Object.keys(CATEGORIES)] as (CategoryId | 'all')[]).map((id) =>
      h('button', { 'aria-pressed': String(filter === id), onclick: () => { filter = id; library.scrollTop = 0; render(); } },
        id === 'all' ? 'All' : CATEGORIES[id].name)));
    library.replaceChildren(...(Object.keys(CATEGORIES) as CategoryId[])
      .filter((id) => filter === 'all' || filter === id)
      .map((id) => {
        const group = CHARACTERS.filter((c) => c.category === id);
        return h('section', {}, h('h2', {}, CATEGORIES[id].name), h('div', { class: 'cards' }, ...group.map(card)));
      }));
    library.scrollTop = scroll;
    const taken = ownerOf(focus.id) >= 0;
    const chosen = focus.versions?.find((v) => (version ? v.id === version : v.ready));
    const versions = focus.versions && h('div', { class: 'versions', role: 'group', 'aria-label': 'Suit' }, ...focus.versions.map((v) =>
      h('button', { 'aria-pressed': String(v === chosen), 'data-version': v.id, onclick: () => { version = v.id; render(); } },
        cardArt(focus, v.id), h('b', {}, v.name), h('span', {}, v.ready ? v.from : 'Later'))));
    const blocked = taken ? 'Already taken' : !isPlayable(focus.id) ? 'Not built yet' : chosen && !chosen.ready ? 'Suit not built yet' : null;
    detail.replaceChildren(...[
      h('div', { class: 'detail-top' }, cardArt(focus),
        h('div', {}, h('h2', {}, focus.name), h('p', {}, `${CATEGORIES[focus.category].name}, ${focus.role}`))),
      versions,
      chosen && h('p', { class: 'strength' }, h('b', {}, `${chosen.name}: `), chosen.strength),
      h('dl', { class: 'powers' }, ...focus.powers.flatMap((p) =>
        [h('dt', {}, p.name), h('dd', {}, `${p.move}. `, h('span', {}, p.effect))])),
      h('p', { class: 'gear' }, h('b', {}, 'You will wear: '), focus.gear.join(', ')),
      h('div', { class: 'actions' },
        h('button', { onclick: undo }, 'Back'),
        h('button', { class: 'primary', disabled: !!blocked, onclick: lock }, blocked ?? `Lock in ${focus.name}`)),
    ].filter((n) => !!n));
    if (refocus) library.querySelector<HTMLElement>(`[data-id="${refocus}"]`)?.focus({ preventScroll: true });
  }

  const el = h('section', { class: 'select' }, h('header', {}, heading, tabs), library, detail);
  render();
  return { el };
}
