import { CATEGORIES, type Character } from '../data/characters';
import { h } from './dom';
import { sigil } from './sigils';

const files = import.meta.glob<string>('/user-cards/*.{png,jpg,jpeg,webp,avif}', { eager: true, query: '?url', import: 'default' });
const pictures = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]));

/** A suit picture is named `<hero>-<suit>`, for example iron-man-nano.jpg, and falls back to the hero's. */
export function cardArt(c: Character, version?: string) {
  const url = (version && pictures.get(`${c.id}-${version}`)) || pictures.get(c.id);
  return h('div', { class: 'art', style: `--tint:${CATEGORIES[c.category].colour}` },
    url ? h('img', { src: url, alt: '' }) : h('span', { class: 'sigil', html: sigil(c.id) }));
}
