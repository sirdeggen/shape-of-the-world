/** Which painted scene belongs to which chapter (the harbour stands in until the others exist). */
export const SCENE_OF = { 1: 'harbour', 2: 'andes', 3: 'prairie', 4: 'coast', 5: 'dusk', 6: 'night' };
export function sceneFor(ctx, chapter, mode = {}) {
  ctx.scene(SCENE_OF[chapter] || 'harbour', mode);
}
