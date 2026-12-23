import { Print } from './paint.js';
import { paintTitle, titleAnchors } from './scenes/hub.js';
import { paintVeranda, verandaAnchors } from './scenes/veranda.js';
import { paintAndes, andesAnchors, paintPrairie, prairieAnchors, paintCoast, coastAnchors, paintDusk, duskAnchors, paintNight, nightAnchors } from './scenes/chapters.js';
import { paintArctic, arcticAnchors } from './scenes/arctic.js';
import { paintHarbour, paintHarbourClouds, harbourAnchors } from './scenes/harbour.js';

const SCENES = {
  andes: { paint: paintAndes, anchors: andesAnchors },
  prairie: { paint: paintPrairie, anchors: prairieAnchors },
  coast: { paint: paintCoast, anchors: coastAnchors },
  dusk: { paint: paintDusk, anchors: duskAnchors },
  night: { paint: paintNight, anchors: nightAnchors },
  arctic: { paint: paintArctic, anchors: arcticAnchors },
  veranda: { paint: paintVeranda, anchors: verandaAnchors },
  title: { paint: paintTitle, anchors: titleAnchors },
  harbour: { paint: paintHarbour, clouds: paintHarbourClouds, anchors: harbourAnchors },
};

const cache = new Map();

/**
 * Paint a chapter or hub scene to a canvas (cached by name, size and mode).
 * Returns { canvas, anchors, clouds }.
 */
export function paintScene(name, W, H, opts = {}) {
  const { dpr = 1, portrait = H > W, play = false } = opts;
  const key = `${name}:${Math.round(W)}x${Math.round(H)}:${dpr}:${portrait}:${play}:${opts.hour ?? ''}`;
  if (cache.has(key)) return cache.get(key);
  const def = SCENES[name] || SCENES.harbour;
  const pr = new Print(W, H, { dpr, seed: 1 });
  const anchors = def.paint(pr, W, H, { portrait, play, hour: opts.hour });
  pr.finish();
  const result = { canvas: pr.canvas, anchors, clouds: def.clouds ? def.clouds(W, H, dpr, portrait, play) : [] };
  cache.set(key, result);
  if (cache.size > 3) cache.delete(cache.keys().next().value);
  return result;
}

export const SCENE_NAMES = Object.keys(SCENES);
