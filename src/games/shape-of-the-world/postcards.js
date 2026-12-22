/**
 * Painted scenes as images. A painting is a few hundred SVG shapes; as an
 * <img> it is decoded off the page and composited as one picture, so a
 * board of postcards or a drifting cloud layer stays light. Each one is
 * painted once per size and kept for this visit.
 */
import { paintVignette } from './scenery.js';

const STEP = 16;
const NS = 'xmlns="http://www.w3.org/2000/svg"';

export function snap(value, min = STEP * 3) {
  return Math.max(min, Math.round(value / STEP) * STEP);
}

export function createPostcards() {
  const urls = new Map();
  const canBlob = typeof Blob === 'function' && typeof URL?.createObjectURL === 'function';

  /** A URL for an SVG string, made once per key. */
  function svgUrl(key, paint) {
    if (!urls.has(key)) {
      let svg = paint();
      if (!svg.includes(NS)) svg = svg.replace('<svg ', `<svg ${NS} `);
      urls.set(key, canBlob
        ? URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
        : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
    }
    return urls.get(key);
  }

  function url({ scene, time, width, height, locked = false }) {
    const w = snap(width, STEP * 4);
    const h = snap(height);
    return svgUrl(`card|${scene}|${time}|${w}|${h}|${locked ? 1 : 0}`, () => paintVignette({ scene, time, width: w, height: h, locked }));
  }

  /** An <img> for an SVG layer; `cls` keeps the layer's own classes for motion. */
  function img(src, cls) {
    return `<img class="${cls}" src="${src}" alt="" decoding="async" draggable="false">`;
  }

  /** Every <svg> layer in a string of layers, turned into images. */
  function layers(key, markup) {
    let index = 0;
    return markup.replace(/<svg class="([^"]*)"[\s\S]*?<\/svg>/g, (svg, cls) => {
      index += 1;
      return img(svgUrl(`${key}|${index}`, () => svg), cls);
    });
  }

  /** Fill an element with a postcard sized to it. */
  function paint(el, opts) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;
    const src = url({ ...opts, width: rect.width, height: rect.height });
    let image = el.querySelector('img.sow-postcard');
    if (!image) {
      el.insertAdjacentHTML('beforeend', img(src, 'sow-postcard'));
      image = el.lastElementChild;
    }
    if (image.getAttribute('src') !== src) image.src = src;
  }

  function destroy() {
    if (canBlob) for (const value of urls.values()) URL.revokeObjectURL(value);
    urls.clear();
  }

  return { url, svgUrl, img, layers, paint, destroy };
}
