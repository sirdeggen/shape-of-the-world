import { mountTitle } from './title.js';
import { mountPlay } from './play.js';
import { mountFlight } from './flight.js';
import { mountDoor } from './door.js';
import { mountIntro, mountVeranda, mountMailbag, mountChapter, mountRest } from './flow.js';
import { mountTrunk, mountGlobeRoom } from './keep.js';
import { mountPress } from './press.js';
import { mountNewGame, mountGrownups, mountPause } from './dialogs.js';

/** Every screen: a function (ctx, args) returning { el, destroy, relayout, test, ... }. */
export const views = {
  title: mountTitle,
  play: mountPlay,
  flight: mountFlight,
  door: mountDoor,
  intro: mountIntro,
  veranda: mountVeranda,
  mailbag: mountMailbag,
  chapter: mountChapter,
  rest: mountRest,
  newgame: mountNewGame,
  grownups: mountGrownups,
  pause: mountPause,
  trunk: mountTrunk,
  globeroom: mountGlobeRoom,
  press: mountPress,
};
