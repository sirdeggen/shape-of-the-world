/**
 * How things are carried (design 3.3). One finger moves one thing. Drag, or tap-tap: tapping a movable thing
 * puts it "in hand" (a dashed gold ring); tapping a target then sends it there. While dragged, a thing rides
 * 56 px above the fingertip so the finger never hides it. Nothing here knows what the targets are: the kind
 * passes drop(x, y, info) and the hand calls it with the finger's position in stage px.
 */
/** How far above the fingertip a carried thing of this height rides. */
export const liftFor = (h) => Math.min(56, h * 0.6 + 20);

export function createHand(ctx, root) {
  let held = null;
  let drag = null;
  const stage = ctx.stage;
  const toStage = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  const setHeld = (next) => {
    if (held?.el) held.el.classList.remove('in-hand');
    held = next;
    if (held?.el) { held.el.classList.add('in-hand'); ctx.sfx.pluck(); }
  };

  /** Make `el` movable. item: any value passed back. cb: { size(): [w, h] ghost size at board scale, drop(x, y, info), pick?, ghost?() } */
  function movable(el, item, cb) {
    el.classList.add('movable');
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      if (drag) { if (drag.el.isConnected && performance.now() - drag.t < 8000) return; cancelDrag(); }
      e.preventDefault();
      e.stopPropagation();
      el.setPointerCapture?.(e.pointerId);
      const [x, y] = toStage(e);
      drag = { el, item, cb, id: e.pointerId, sx: x, sy: y, x, y, moved: false, ghost: null, t: performance.now() };
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId || drag.el !== el) return;
      const [x, y] = toStage(e);
      drag.x = x; drag.y = y;
      if (!drag.moved && Math.hypot(x - drag.sx, y - drag.sy) > 7) {
        drag.moved = true;
        setHeld(null);
        cb.pick?.(item);
        ctx.sfx.pluck();
        const ghost = cb.ghost ? cb.ghost() : el.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.classList.remove('in-hand', 'movable');
        const r = el.getBoundingClientRect();
        const s = stage.getBoundingClientRect();
        ghost.style.position = 'absolute';
        ghost.style.left = `${r.left - s.left}px`;
        ghost.style.top = `${r.top - s.top}px`;
        ghost.style.width = `${r.width}px`;
        ghost.style.height = `${r.height}px`;
        ghost.style.pointerEvents = 'none';
        ghost.style.zIndex = 80;
        stage.append(ghost);
        drag.ghost = ghost;
        drag.gw = r.width; drag.gh = r.height;
        const [bw, bh] = cb.size ? cb.size(item) : [r.width, r.height];
        requestAnimationFrame(() => { if (drag?.ghost) { drag.gw = bw; drag.gh = bh; position(); } });
        el.classList.add('lifted');
      }
      if (drag.moved) position();
    });
    const end = (e) => {
      if (!drag || drag.id !== e.pointerId || drag.el !== el) return;
      const d = drag;
      drag = null;
      el.classList.remove('lifted');
      if (d.ghost) {
        const cx = parseFloat(d.ghost.style.left) + d.gw / 2;
        const cy = parseFloat(d.ghost.style.top) + d.gh / 2;
        d.ghost.remove();
        if (e.type === 'pointercancel') { cb.cancel?.(item); return; }
        cb.drop(d.x, d.y, { tap: false, cx, cy });
      } else if (e.type !== 'pointercancel') {
        // a tap: pick it up, or put it back if it is already in hand
        if (held && held.el === el) setHeld(null);
        else setHeld({ el, item, cb });
        cb.tap?.(item, !!held);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    function position() {
      const g = drag?.ghost;
      if (!g) return;
      const lift = liftFor(drag.gh);
      g.style.width = `${drag.gw}px`;
      g.style.height = `${drag.gh}px`;
      g.style.left = `${drag.x - drag.gw / 2}px`;
      g.style.top = `${drag.y - drag.gh / 2 - lift}px`;
    }
  }

  /** Drop whatever is being dragged without placing it (a relayout rebuilt the element, the pointer was lost). */
  function cancelDrag() {
    const d = drag;
    drag = null;
    if (!d) return;
    d.el.classList?.remove('lifted');
    d.ghost?.remove();
    if (d.moved) d.cb.cancel?.(d.item);
  }
  // the element that owns a drag can be rebuilt by a relayout, and then its own pointerup never arrives
  const lost = (e) => { if (drag && e.pointerId === drag.id && !drag.el.isConnected) cancelDrag(); };
  globalThis.addEventListener?.('pointerup', lost, true);
  globalThis.addEventListener?.('pointercancel', lost, true);

  /** A tap on a target while something is in hand sends it there. Returns true when it was used. */
  function tapAt(x, y) {
    if (!held) return false;
    const h = held;
    setHeld(null);
    h.cb.drop(x, y, { tap: true, cx: x, cy: y });
    return true;
  }

  const destroy = () => { cancelDrag(); globalThis.removeEventListener?.('pointerup', lost, true); globalThis.removeEventListener?.('pointercancel', lost, true); };
  return { liftFor, movable, tapAt, cancelDrag, destroy, get held() { return held; }, clear: () => setHeld(null), setHeld, toStage };
}
