/** The door or gate of each place (design S8): flat plates, 8 to 10 shapes, viewBox 300 x 420 with the ground at y 410. */
const N = '#14264A';
const GOLD = '#F4B731';
const VERM = '#E5472B';
const TEAL = '#1D8F94';
const ULTRA = '#274BA0';
const PAPER = '#F6EACB';
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const c = (x, y, rad, f) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}"/>`;
const shade = (x, y, w, h) => r(x, y, w, h, N, 0).replace('/>', ' opacity="0.22"/>');

const FAMILIES = {
  adobe: () => [r(20, 150, 260, 262, '#E7C9A0'), shade(190, 150, 90, 262), r(20, 140, 260, 16, '#C98F2D'), r(100, 210, 100, 202, TEAL, 4), p('M100 214 Q150 150 200 214 Z', TEAL), r(112, 228, 76, 184, '#14808A'), c(176, 320, 5, GOLD), r(36, 190, 44, 56, N, 3), r(36, 190, 44, 8, VERM), r(220, 190, 44, 56, N, 3), p('M20 410 H280', N)],
  farm: () => [r(20, 290, 14, 120, '#8B5A2B'), r(266, 290, 14, 120, '#8B5A2B'), r(34, 310, 232, 10, '#C98F2D'), r(34, 350, 232, 10, '#C98F2D'), p('M34 310 L150 360 L150 350 L34 306 Z M266 310 L150 360 L150 350 L266 306 Z', '#8B5A2B'), r(20, 150, 260, 120, '#D9472B'), p('M10 150 L150 70 L290 150 Z', '#B33520'), r(120, 190, 60, 80, PAPER), p('M120 190 L180 270 M180 190 L120 270', N, 'stroke="#14264A" stroke-width="5"'), shade(210, 150, 70, 120)],
  coast: () => [r(30, 120, 240, 292, '#FFF1D0'), shade(200, 120, 70, 292), p('M80 412 V230 Q150 130 220 230 V412 Z', '#E5472B'), p('M96 412 V236 Q150 156 204 236 V412 Z', '#FFF1D0'), r(98, 236, 104, 176, TEAL), p('M98 240 Q150 170 202 240 Z', '#14808A'), c(186, 330, 5, GOLD), r(30, 110, 240, 14, ULTRA), p('M20 110 H280 L260 80 H40 Z', '#F57C1F')],
  sliding: () => [r(30, 160, 240, 252, '#8A5A3A'), p('M20 160 L150 100 L280 160 L270 176 H30 Z', '#3A4F7A'), r(60, 200, 90, 212, '#FFF8E6'), r(150, 200, 90, 212, '#FFF8E6'), p('M105 200 V412 M195 200 V412 M60 270 H240 M60 340 H240', N, 'stroke="#14264A" stroke-width="3" fill="none"'), r(40, 400, 220, 12, '#9AA0A8'), shade(200, 160, 70, 252)],
  compound: () => [r(10, 190, 280, 222, '#D9A04A'), shade(200, 190, 90, 222), r(90, 250, 120, 162, '#7A4A2A', 3), p('M90 250 Q150 190 210 250 Z', '#7A4A2A'), p('M110 412 V262 M150 412 V232 M190 412 V262', '#5B3A29', 'stroke="#5B3A29" stroke-width="6" fill="none"'), c(150, 180, 22, '#2F8F6B'), c(120, 190, 18, '#2F8F6B'), c(180, 190, 18, '#2F8F6B'), r(144, 190, 12, 30, '#5B3A29')],
  pyramid: () => [p('M20 412 L150 110 L280 412 Z', '#E2B864'), p('M150 110 L280 412 L190 412 Z', '#B98A3E'), r(116, 290, 68, 122, N, 3), r(124, 298, 52, 114, '#3A2F63'), p('M130 330 h40 M130 350 h40 M130 370 h40', GOLD, 'stroke="#F4B731" stroke-width="4" fill="none"')],
  cabin: () => [r(30, 170, 240, 242, '#B33520'), shade(190, 170, 80, 242), p('M16 172 L150 90 L284 172 Z', '#14264A'), p('M16 172 L150 90 L284 172 L270 176 L150 106 L30 176 Z', PAPER), r(110, 240, 80, 172, '#FFF8E6', 3), r(118, 248, 64, 164, ULTRA), r(48, 210, 44, 44, N, 3), r(52, 214, 36, 36, GOLD), r(208, 210, 44, 44, N, 3), r(212, 214, 36, 36, GOLD)],
  city: () => [r(30, 130, 240, 282, '#8E5A38'), shade(200, 130, 70, 282), r(100, 250, 100, 162, ULTRA, 4), r(110, 260, 80, 152, '#1B3478'), c(180, 340, 5, GOLD), r(46, 170, 38, 60, GOLD), r(216, 170, 38, 60, GOLD), r(30, 120, 240, 14, N), r(100, 230, 100, 12, PAPER)],
  tower: () => [r(70, 60, 160, 352, '#D9C8A0'), shade(190, 60, 40, 352), r(116, 270, 68, 142, VERM, 3), p('M116 274 Q150 220 184 274 Z', VERM), c(150, 150, 26, PAPER), p('M150 150 V132 M150 150 H166', N, 'stroke="#14264A" stroke-width="4" fill="none"'), p('M60 60 L150 10 L240 60 Z', ULTRA)],
};
export const DOOR_OF = { PE: 'adobe', BOL: 'adobe', COL: 'adobe', MX: 'adobe', CL: 'adobe', ES: 'adobe', AR: 'adobe', OK: 'farm', IA: 'farm', OR: 'farm', WA: 'farm', KEN: 'coast', TZ: 'coast', AU: 'coast', NZ: 'coast', JP: 'sliding', SEN: 'compound', EG: 'pyramid', NO: 'cabin', GB: 'tower' };

/** The door as an SVG string for a place (falls back to the city door). */
export function doorSvg(placeId) {
  const f = FAMILIES[DOOR_OF[placeId]] || FAMILIES.city;
  return `<svg viewBox="0 0 300 420" class="door-art" aria-hidden="true" focusable="false">${f().join('')}<path d="M0 412 H300" stroke="#14264A" stroke-width="6"/></svg>`;
}
