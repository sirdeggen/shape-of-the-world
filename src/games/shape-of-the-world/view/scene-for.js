/** Which painted scene belongs to which chapter (the harbour stands in until the others exist). */
export const SCENE_OF = { 1: 'harbour', 2: 'andes', 3: 'prairie', 4: 'coast', 5: 'dusk', 6: 'night' };
export function sceneFor(ctx, chapter, mode = {}) {
  ctx.scene(SCENE_OF[chapter] || 'harbour', mode);
}

/**
 * The picture behind a door follows the place, not the chapter: a fjord for the far north, a harbour for the sea towns of the
 * south Pacific, hills for Chile and Peru, palms for the African coast and the Nile. Anywhere else keeps the chapter's own.
 */
export const DOOR_SCENE = {
  NO: 'arctic', FIN: 'arctic', SE: 'arctic', RU: 'arctic', IS: 'arctic', GL: 'arctic', CAN: 'arctic',
  AU: 'harbour', NZ: 'harbour', JP: 'harbour',
  CL: 'andes', PE: 'andes', BOL: 'andes', AR: 'andes',
  EG: 'coast', SDN: 'coast', KEN: 'coast', TZ: 'coast', MZ: 'coast', MG: 'coast', ZA: 'coast', NG: 'coast',
};
export function sceneForDoor(ctx, placeId, chapter, mode = {}) {
  ctx.scene(DOOR_SCENE[placeId] || SCENE_OF[chapter] || 'harbour', mode);
}
