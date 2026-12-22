import { meta } from './shape-of-the-world/meta.js';

export const games = [
  { ...meta, load: () => import('./shape-of-the-world/game.js') },
];
