// Draws the app icon (a cream V with a dot below it, like the tone mark in "Việt", on deep teal)
// as PNG and SVG files. The maskable icon has the same artwork, smaller, well inside the safe zone.
// Usage: node tools/make-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

const TEAL = [15, 118, 110]; // #0F766E
const CREAM = [253, 246, 227]; // #FDF6E3

// The letter V: two bars meeting at the bottom, then the dot (the "nặng" tone mark) under it.
const BAR = 0.055; // half the thickness of a stroke
const TOP_LEFT = [0.28, 0.2];
const TOP_RIGHT = [0.72, 0.2];
const BOTTOM = [0.5, 0.66];
const DOT = { at: [0.5, 0.8], r: 0.055 };

const near = ([ax, ay], [bx, by], x, y, d) => {
  const vx = bx - ax;
  const vy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(x - (ax + t * vx), y - (ay + t * vy)) <= d;
};

// scale shrinks the artwork towards the centre of the icon.
const isCream = (px, py, scale) => {
  const x = 0.5 + (px - 0.5) / scale;
  const y = 0.5 + (py - 0.5) / scale;
  return (
    near(TOP_LEFT, BOTTOM, x, y, BAR) ||
    near(TOP_RIGHT, BOTTOM, x, y, BAR) ||
    Math.hypot(x - DOT.at[0], y - DOT.at[1]) <= DOT.r
  );
};

function png(size, scale) {
  const ss = 4; // supersampling for smooth edges
  const rows = [];
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let px = 0; px < size; px++) {
      let hits = 0;
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) if (isCream((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, scale)) hits++;
      const t = hits / (ss * ss);
      for (let c = 0; c < 3; c++) row[1 + px * 3 + c] = Math.round(TEAL[c] * (1 - t) + CREAM[c] * t);
    }
    rows.push(row);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolor RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const dir = new URL('../icons/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const size of [180, 192, 512]) writeFileSync(new URL(`icon-${size}.png`, dir), png(size, 1));
// Maskable: the phone may crop to a circle, so the artwork stays well inside the middle.
writeFileSync(new URL('icon-maskable-512.png', dir), png(512, 0.8));

const p = (v) => (v * 100).toFixed(1);
const stroke = (a, b) => `<path d="M${p(a[0])} ${p(a[1])}L${p(b[0])} ${p(b[1])}" stroke="#FDF6E3" stroke-width="${p(BAR * 2)}" stroke-linecap="round" fill="none"/>`;
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
  `<clipPath id="r"><rect width="100" height="100" rx="22"/></clipPath><g clip-path="url(#r)">` +
  `<rect width="100" height="100" fill="#0F766E"/>` +
  stroke(TOP_LEFT, BOTTOM) +
  stroke(TOP_RIGHT, BOTTOM) +
  `<circle cx="${p(DOT.at[0])}" cy="${p(DOT.at[1])}" r="${p(DOT.r)}" fill="#FDF6E3"/></g></svg>\n`;
writeFileSync(new URL('icon.svg', dir), svg);
console.log('Icons written to icons/');
