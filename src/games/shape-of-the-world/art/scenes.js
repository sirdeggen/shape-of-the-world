import { Print } from './paint.js';
import { paintTitle, titleAnchors } from './scenes/hub.js';
import { paintHarbour, paintHarbourClouds, harbourAnchors } from './scenes/harbour.js';

const SCENES = {
  title: { paint: paintTitle, anchors: titleAnchors },
  harbour: { paint: paintHarbour, clouds: paintHarbourClouds, anchors: harbourAnchors },
};

const cache = new Map();

/**
 * Paint a chapter or hub scene to a canvas (cached by name, size and mode).
 * Returns { canvas, anchors, clouds }.
 */
export function paintScene(name, W, H, { dpr = 1, portrait = H > W, play = false } = {}) {
  const key = `${name}:${Math.round(W)}x${Math.round(H)}:${dpr}:${portrait}:${play}`;
  if (cache.has(key)) return cache.get(key);
  const def = SCENES[name];
  const pr = new Print(W, H, { dpr, seed: 1 });
  const anchors = def.paint(pr, W, H, { portrait, play });
  pr.finish();
  const result = { canvas: pr.canvas, anchors, clouds: def.clouds ? def.clouds(W, H, dpr, portrait, play) : [] };
  cache.set(key, result);
  if (cache.size > 3) cache.delete(cache.keys().next().value);
  return result;
}

export const SCENE_NAMES = Object.keys(SCENES);
