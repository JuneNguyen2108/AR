type Child = Node | string | null | undefined | false;
type Props = Record<string, unknown>;

/** Tiny element builder: h('button', { class: 'x', onclick: fn }, 'Label'). */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') el.innerHTML = v as string;
    else if (k === 'class') el.className = v as string;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  el.append(...children.filter((c): c is Node | string => !!c));
  return el;
}

/** Runs `fn` every frame until the returned function is called. */
export function loop(fn: (now: number) => void) {
  let id = requestAnimationFrame(function tick(now) {
    id = requestAnimationFrame(tick);
    fn(now);
  });
  return () => cancelAnimationFrame(id);
}
