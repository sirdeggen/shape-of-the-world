/**
 * Where everything sits, computed from the stage size (design 3.2). Rects are CSS px, relative to the
 * stage. Landscape is designed at 1024 x 768, portrait at 768 x 1024; `u` is px per design unit and the
 * extra room of other shapes goes to the board, never to empty margins.
 */
export function computeLayout(W, H, mode = '') {
  const portrait = H > W * 1.05;
  const u = portrait ? Math.min(W / 768, H / 1024) : Math.min(W / 1024, H / 768);
  const Wd = W / u;
  const Hd = H / u;
  const narrow = W < 520;
  const px = (r) => ({ x: r.x * u, y: r.y * u, w: r.w * u, h: r.h * u });
  const tk = Math.max(64, 72 * u);
  const m = 24;
  const capH = narrow ? 68 / u : 70;
  const hdrH = Math.max(84, 84 * u) / u;
  let d;
  if (!portrait) {
    const rc = Math.min(330, Wd * 0.31);
    const boardW = Wd - m * 2 - rc - 18;
    // Stella's line has its own band between the buttons and the board (the title ribbon lives in the button row)
    const boardY = hdrH + 90;
    // 'rows': the clue puzzles give the tray three full-width rows for their cards, so no card is ever cut
    const boardH = Math.max(mode === 'rows' ? 342 : 0, Math.max(hdrH + 56, Hd * 0.197) + Hd * (mode === 'rows' ? 0.455 : 0.545) - boardY);
    const trayY = boardY + boardH + 12;
    const ground = Hd - 16;
    d = {
      board: { x: m, y: boardY, w: boardW, h: boardH },
      tray: { x: m, y: trayY, w: boardW, h: Hd - trayY - 14 },
      letter: { x: Wd - m - rc, y: hdrH + 2, w: rc, h: Math.max(250, Hd * 0.30 + (Hd - 768) * 0.4) + 110 },
      audrey: { cx: Wd - m - rc + rc * 0.24, h: Math.min(Hd * 0.32, 270), ground },
      stella: { cx: Wd - m - rc * 0.28, h: Math.min(Hd * 0.335, 290), ground },
      ledge: { x: Wd - m - rc - 6, y: ground, w: rc + m + 6, h: Hd - ground },
    };
    d.letter.h = d.audrey.ground - Math.max(d.audrey.h, d.stella.h) - d.letter.y - 12;
  } else {
    const boardW = Wd - 48;
    // the caption band (Stella's lines) sits between the buttons and the board; the board gives up the room it takes
    const boardY = hdrH + 80;
    const boardH = Hd * 0.40 - 52;
    const panelY = boardY + boardH + 10;
    const bandH = Math.min(mode === 'rows' ? 270 : 240, Hd * 0.26);
    const ground = Hd - 14;
    const panelH = Math.max(150, ground - bandH - panelY - 10);
    if (narrow) {
      // a phone: the tray runs the full width; the two figures stand small at its ends
      const trayH = (mode === 'rows' ? 120 : mode === 'tall' ? 252 : 196) / u;
      const g2 = Hd - 6 / u;
      const bY = hdrH + 8 + capH + 4 / u;
      // the globe puzzles give the round world more of the board: the letter is folded away once she starts, so it can sit lower
      const bH = Math.max(210 / u, Hd * 0.25) + (mode === 'globe' ? 84 / u : 0);
      const pY = bY + bH + 8 / u;
      d = {
        board: { x: 6 / u, y: bY, w: Wd - 12 / u, h: bH },
        letter: { x: 6 / u, y: pY, w: Wd - 12 / u, h: Math.max(120 / u, g2 - trayH - 8 / u - pY) },
        tray: { x: 6 / u, y: g2 - trayH, w: Wd - 12 / u, h: trayH },
        audrey: { cx: 40 / u, h: 118 / u, ground: g2 },
        stella: { cx: Wd - 40 / u, h: 122 / u, ground: g2 },
        ledge: { x: 0, y: g2, w: Wd, h: Hd - g2 },
      };
    } else d = {
      board: { x: 24, y: boardY, w: boardW, h: boardH },
      letter: { x: 24, y: panelY, w: boardW, h: panelH },
      // Audrey keeps a column on the left; Stella a slightly wider one on the right, so her wing never lies over the tray's last control
      tray: { x: 24 + Math.min(130, Wd * 0.17), y: ground - bandH + 4, w: boardW - Math.min(130, Wd * 0.17) - Math.min(140, Wd * 0.18), h: bandH - 4 },
      audrey: { cx: 24 + 54, h: Math.min(bandH, 250), ground },
      stella: { cx: Wd - 54, h: Math.min(bandH + 20, 210), ground },
      ledge: { x: 0, y: ground, w: Wd, h: Hd - ground },
    };
  }
  // where Stella's line may sit: beside the title in the header band (landscape) or in its own strip above the board
  d.caption = portrait
    ? { x: narrow ? 66 / u : 24, y: hdrH + 4 / u, w: narrow ? Wd - 132 / u : Wd - 48, h: capH }
    : { x: d.board.x, y: hdrH + 4, w: d.board.w, h: d.board.y - hdrH - 10 };
  const rects = {};
  for (const k of ['board', 'tray', 'letter', 'ledge', 'caption']) rects[k] = px(d[k]);
  return {
    W, H, u, Wd, Hd, portrait, narrow, tk, ...rects,
    audrey: { cx: d.audrey.cx * u, h: d.audrey.h * u, ground: d.audrey.ground * u },
    stella: { cx: d.stella.cx * u, h: d.stella.h * u, ground: d.stella.ground * u },
    hdr: { h: hdrH * u },
  };
}

export const place = (el, r) => {
  el.style.left = `${r.x}px`;
  el.style.top = `${r.y}px`;
  el.style.width = `${r.w}px`;
  el.style.height = `${r.h}px`;
};

/** Position a figure SVG by the centre of its feet and its height. aspect = width / height of its viewBox. */
export function stand(el, cx, ground, h, aspect, footFrac = 0.97) {
  const w = h * aspect;
  el.style.width = `${w}px`;
  el.style.height = `${h}px`;
  el.style.left = `${cx - w / 2}px`;
  el.style.top = `${ground - h * footFrac}px`;
}
