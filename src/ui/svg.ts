/** Turns our own trusted SVG markup into an element. */
export const el = (markup: string) => {
  const t = document.createElement('template');
  t.innerHTML = markup;
  return t.content.firstElementChild as SVGSVGElement;
};
