/**
 * The shape flies home: the move that carries a silhouette's on-screen box
 * onto the place's box on the map. Boxes are { x, y, width, height } in
 * CSS px. The scale keeps the shape's proportions (it matches the area when
 * the two boxes differ a little), and the move is about the centre of the
 * first box: set transform-origin there, then transform
 * translate(tx, ty) scale(s).
 */
export function flightTransform(from, to) {
  const ox = from.x + from.width / 2;
  const oy = from.y + from.height / 2;
  const s = Math.sqrt((to.width * to.height) / Math.max(1e-6, from.width * from.height));
  return {
    tx: to.x + to.width / 2 - ox,
    ty: to.y + to.height / 2 - oy,
    s: Number.isFinite(s) && s > 0 ? s : 1,
    ox,
    oy,
  };
}

/** Where a point of the first box lands after the flight. */
export function flyPoint([x, y], { tx, ty, s, ox, oy }) {
  return [ox + (x - ox) * s + tx, oy + (y - oy) * s + ty];
}
