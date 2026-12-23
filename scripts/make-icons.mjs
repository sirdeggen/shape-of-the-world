import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, r, g, b, a) {
  if (a <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  const sa = a / 255;
  const da = img.data[i + 3] / 255;
  const out = sa + da * (1 - sa);
  if (out <= 0) return;
  img.data[i] = (r * sa + img.data[i] * da * (1 - sa)) / out;
  img.data[i + 1] = (g * sa + img.data[i + 1] * da * (1 - sa)) / out;
  img.data[i + 2] = (b * sa + img.data[i + 2] * da * (1 - sa)) / out;
  img.data[i + 3] = out * 255;
}

const ULTRA = [39, 75, 160, 255];
const NAVY = [20, 38, 74, 255];
const GOLD = [244, 183, 49, 255];
const RAY = [52, 92, 178, 255];
const CREAM = [246, 234, 203, 255];
const WHITE = [255, 248, 230, 255];
const VERM = [229, 71, 43, 255];
const SHADOW = [12, 26, 62, 255];

function fillSolid(img, color) {
  const [r, g, b, a] = color;
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = r;
    img.data[i + 1] = g;
    img.data[i + 2] = b;
    img.data[i + 3] = a;
  }
}

function fillCircle(img, cx, cy, rad, color) {
  const [r, g, b, a] = color;
  const y0 = Math.max(0, Math.floor(cy - rad - 1));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + rad + 1));
  const x0 = Math.max(0, Math.floor(cx - rad - 1));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + rad + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = Math.max(0, Math.min(1, rad + 0.75 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov);
    }
  }
}

function fillEllipse(img, cx, cy, rx, ry, color, rot = 0) {
  const [r, g, b, a] = color;
  const pad = Math.max(rx, ry) + 2;
  const y0 = Math.max(0, Math.floor(cy - pad));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + pad));
  const x0 = Math.max(0, Math.floor(cx - pad));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + pad));
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
      const cov = Math.max(0, Math.min(1, 1.08 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov * 0.92 + (d < 1 ? a * 0.08 : 0));
    }
  }
}

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPoly(img, pts, color) {
  const [r, g, b, a] = color;
  let minX = img.w;
  let minY = img.h;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const x0 = Math.max(0, Math.floor(minX));
  const y0 = Math.max(0, Math.floor(minY));
  const x1 = Math.min(img.w - 1, Math.ceil(maxX));
  const y1 = Math.min(img.h - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let hits = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        if (pointInPoly(x + ox, y + oy, pts)) hits += 1;
      }
      if (hits) blend(img, x, y, r, g, b, a * (hits / 4));
    }
  }
}

/** The icon: a poster of a turning globe with a white stork across it (same picture as public/favicon.svg). */
function drawScene(img, pad) {
  const s = img.w;
  const span = s - pad * 2;
  const u = (n) => pad + (n / 100) * span;
  const v = (n) => (n / 100) * span;
  // sunburst: eighteen thin rays from the middle in a slightly lighter blue
  for (let i = 0; i < 18; i += 1) {
    const a0 = (i / 18) * Math.PI * 2;
    const a1 = a0 + Math.PI / 18;
    fillPoly(img, [[u(50), u(50)], [u(50 + Math.cos(a0) * 90), u(50 + Math.sin(a0) * 90)], [u(50 + Math.cos(a1) * 90), u(50 + Math.sin(a1) * 90)]], RAY);
  }
  // the globe with its flat shadow
  fillCircle(img, u(54), u(60), v(31), SHADOW);
  fillCircle(img, u(50), u(55), v(31), NAVY);
  fillEllipse(img, u(46), u(48), v(8), v(13), GOLD, 0.3);
  fillEllipse(img, u(60), u(46), v(9), v(6), GOLD, -0.2);
  fillEllipse(img, u(53), u(64), v(6), v(10), GOLD, 0.2);
  // the orbit: dashes along a tilted ellipse
  for (let i = 0; i < 40; i += 1) {
    const t = (i / 40) * Math.PI * 2;
    if (i % 2) continue;
    const x = 50 + Math.cos(t) * 42;
    const y = 55 + Math.sin(t) * 12 + Math.cos(t) * -8;
    fillCircle(img, u(x), u(y), v(1.5), CREAM);
  }
  // the stork: white body, neck, vermilion bill and legs, with a navy shadow
  const stork = (dx, dy, body, bill) => {
    fillEllipse(img, u(38 + dx), u(34 + dy), v(14), v(6), body, -0.25);
    fillPoly(img, [[u(46 + dx), u(33 + dy)], [u(60 + dx), u(22 + dy)], [u(63 + dx), u(25 + dy)], [u(50 + dx), u(37 + dy)]], body);
    fillCircle(img, u(62 + dx), u(22 + dy), v(3.4), body);
    fillPoly(img, [[u(64 + dx), u(20.5 + dy)], [u(82 + dx), u(24 + dy)], [u(64 + dx), u(24.5 + dy)]], bill);
    fillPoly(img, [[u(24 + dx), u(36 + dy)], [u(28 + dx), u(43 + dy)], [u(17 + dx), u(50 + dy)], [u(15 + dx), u(48 + dy)]], bill);
    fillPoly(img, [[u(26 + dx), u(36 + dy)], [u(30 + dx), u(42 + dy)], [u(23 + dx), u(53 + dy)], [u(21 + dx), u(51 + dy)]], bill);
  };
  stork(2.5, 3.5, SHADOW, SHADOW);
  stork(0, 0, WHITE, VERM);
  fillPoly(img, [[u(26), u(31)], [u(40), u(36)], [u(30), u(41)], [u(24), u(36)]], NAVY);
}

function render(size, maskable) {
  const img = create(size, size);
  fillSolid(img, ULTRA);
  // the maskable version keeps everything inside the 66 percent safe circle
  drawScene(img, maskable ? size * 0.17 : size * 0.04);
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
