// One-day world news image: Friday 27 November 2026.
//
// A pure Node.js program (standard library only). It draws a newspaper
// front page with a tiny raster canvas and a 5x7 bitmap font, then writes
// a deterministic PNG to /output/entry.png (or $MAKEFUN_OUTPUT_DIR).
// No network, no randomness, no clock: two runs write identical bytes.
//
// The stories below are the day's news as first reported on Friday
// 27 November 2026, checked against several news summaries that day:
// the EU summit ending without a Ukraine funding deal, tanker incidents
// in the Strait of Hormuz pushing oil toward $100, a Houthi strike on
// Saudi Aramco's Jazan refinery, Israeli strikes in Gaza, a Russian
// drone barrage over Ukraine, and a hung parliament in New Zealand.

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const W = 1024;
const H = 1024;
const PAPER = [246, 241, 229];
const INK = [20, 20, 20];
const RED = [176, 42, 32];
const BLUE = [29, 78, 137];
const GOLD = [212, 175, 55];
const GREY = [110, 110, 104];
const WHITE = [255, 255, 255];
const ORANGE = [214, 110, 30];
const TEAL = [18, 102, 94];

// ---------------------------------------------------------------- font
// A 5x7 bitmap font, '1' is ink, '0' is empty. Uppercase only; the text
// routines uppercase everything before drawing.

const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '\u2022': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
};

// ---------------------------------------------------------------- canvas
// A plain RGB frame buffer with a few drawing primitives. Everything is
// integer math, so the picture is identical on every run.

const buf = Buffer.alloc(W * H * 3);

function setPx(x, y, c) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}

function fillRect(x, y, w, h, c) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w);
  const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) setPx(xx, yy, c);
  }
}

function hline(x, y, w, c) {
  fillRect(x, y, w, 1, c);
}

function disc(cx, cy, r, c) {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    fillRect(cx - dx, cy + dy, dx * 2 + 1, 1, c);
  }
}

function ring(cx, cy, r, t, c) {
  disc(cx, cy, r, c);
  disc(cx, cy, r - t, PAPER);
}

function tri(x0, y0, x1, y1, x2, y2, c) {
  const minX = Math.max(0, Math.min(x0, x1, x2));
  const maxX = Math.min(W - 1, Math.max(x0, x1, x2));
  const minY = Math.max(0, Math.min(y0, y1, y2));
  const maxY = Math.min(H - 1, Math.max(y0, y1, y2));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const s0 = (x - x0) * (y1 - y0) - (y - y0) * (x1 - x0);
      const s1 = (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
      const s2 = (x - x2) * (y0 - y2) - (y - y2) * (x0 - x2);
      if ((s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0)) {
        setPx(x, y, c);
      }
    }
  }
}

function starburst(cx, cy, rOuter, rInner, points, c) {
  for (let i = 0; i < points; i++) {
    const a0 = (i / points) * Math.PI * 2;
    const a1 = ((i + 0.5) / points) * Math.PI * 2;
    const a2 = ((i + 1) / points) * Math.PI * 2;
    tri(
      cx + Math.round(Math.cos(a0) * rOuter), cy + Math.round(Math.sin(a0) * rOuter),
      cx + Math.round(Math.cos(a1) * rInner), cy + Math.round(Math.sin(a1) * rInner),
      cx + Math.round(Math.cos(a2) * rOuter), cy + Math.round(Math.sin(a2) * rOuter),
      c,
    );
  }
  disc(cx, cy, rInner, c);
}

// ---------------------------------------------------------------- text
function textWidth(s, scale) {
  return (s.length * 6 - 1) * scale;
}

function drawText(s, x, y, scale, color) {
  const str = String(s).toUpperCase();
  let cx = x;
  for (const ch of str) {
    const g = FONT[ch];
    if (g) {
      for (let r = 0; r < 7; r++) {
        const row = g[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') fillRect(cx + c * scale, y + r * scale, scale, scale, color);
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawTextCentered(s, x, y, w, scale, color) {
  const tw = textWidth(String(s), scale);
  drawText(s, x + Math.floor((w - tw) / 2), y, scale, color);
}

function wrap(s, maxW, scale) {
  const words = String(s).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (textWidth(t, scale) <= maxW) {
      cur = t;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawLines(lines, x, y, scale, color, lh) {
  lines.forEach((ln, i) => drawText(ln, x, y + i * lh, scale, color));
}

// ---------------------------------------------------------------- png
// Minimal deterministic PNG writer: 8-bit RGB, no filtering, zlib level 9.

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(data) {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  const crcData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  out.writeUInt32BE(crc32(crcData), 8 + data.length);
  return out;
}

function encodePNG() {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- icons
// Small flat pictograms, one per story, drawn from circles, rectangles
// and triangles. Each fits in a box of about 100 by 80 pixels.

function iconEU(cx, cy) {
  disc(cx, cy, 52, BLUE);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    disc(cx + Math.round(Math.cos(a) * 36), cy + Math.round(Math.sin(a) * 36), 5, GOLD);
  }
  disc(cx, cy, 12, BLUE);
  drawTextCentered('EU', cx - 30, cy - 10, 60, 3, GOLD);
}

function iconOil(cx, cy) {
  // A barrel with a flame above it.
  tri(cx - 16, cy - 6, cx + 16, cy - 6, cx, cy - 44, ORANGE);
  disc(cx, cy - 8, 12, ORANGE);
  fillRect(cx - 30, cy + 2, 60, 44, INK);
  fillRect(cx - 30, cy + 12, 60, 3, PAPER);
  fillRect(cx - 30, cy + 30, 60, 3, PAPER);
}

function iconRefinery(cx, cy) {
  // Refinery blocks with chimneys and a flame.
  fillRect(cx - 42, cy - 2, 84, 48, GREY);
  fillRect(cx - 42, cy - 2, 84, 6, INK);
  fillRect(cx - 34, cy - 34, 10, 34, INK);
  fillRect(cx - 8, cy - 44, 10, 44, INK);
  fillRect(cx + 18, cy - 28, 10, 28, INK);
  tri(cx - 3, cy - 40, cx + 7, cy - 40, cx + 2, cy - 50, ORANGE);
  disc(cx + 2, cy - 44, 5, ORANGE);
}

function iconBlast(cx, cy) {
  // An impact burst over rooftops.
  starburst(cx, cy - 8, 40, 14, 8, RED);
  disc(cx, cy - 8, 10, GOLD);
  fillRect(cx - 44, cy + 22, 26, 22, INK);
  fillRect(cx - 12, cy + 14, 24, 30, INK);
  fillRect(cx + 18, cy + 26, 26, 18, INK);
}

function iconDrone(cx, cy) {
  // A quadcopter drone seen from the side.
  fillRect(cx - 26, cy - 8, 52, 16, INK);
  fillRect(cx - 8, cy + 8, 16, 10, INK);
  fillRect(cx - 52, cy - 12, 26, 4, INK);
  fillRect(cx + 26, cy - 12, 26, 4, INK);
  disc(cx - 52, cy - 12, 8, GREY);
  disc(cx + 52, cy - 12, 8, GREY);
  fillRect(cx - 66, cy - 14, 28, 3, INK);
  fillRect(cx + 38, cy - 14, 28, 3, INK);
}

function iconParliament(cx, cy) {
  // A parliament building: steps, columns, roof.
  tri(cx - 46, cy - 6, cx + 46, cy - 6, cx, cy - 40, INK);
  fillRect(cx - 40, cy - 6, 80, 8, INK);
  for (let i = 0; i < 5; i++) {
    fillRect(cx - 36 + i * 16, cy + 2, 8, 30, INK);
  }
  fillRect(cx - 46, cy + 32, 92, 8, INK);
}

// ---------------------------------------------------------------- layout
function rule(y, weight, color) {
  fillRect(28, y, W - 56, weight, color || INK);
}

function storyColumn(x, y, w, icon, kicker, kickerColor, headline, dek) {
  icon(x + Math.floor(w / 2), y + 46);
  drawTextCentered(kicker, x, y + 94, w, 2, kickerColor);
  const head = wrap(headline, w, 3);
  drawLines(head, x, y + 116, 3, INK, 26);
  const body = wrap(dek, w, 2);
  drawLines(body, x, y + 116 + head.length * 26 + 6, 2, INK, 18);
}

function render() {
  fillRect(0, 0, W, H, PAPER);

  // Masthead.
  drawTextCentered('SUMMING UP THE DAY IN ONE PICTURE', 0, 22, W, 2, GREY);
  drawTextCentered('THE WORLD IN ONE IMAGE', 0, 46, W, 6, INK);
  rule(102, 2, INK);

  // Date bar: the day this image sums up, in plain sight.
  fillRect(28, 110, W - 56, 46, RED);
  drawTextCentered('FRIDAY 27 NOVEMBER 2026', 28, 122, W - 56, 4, WHITE);
  rule(164, 3, INK);

  // Lead story: the EU summit deadlock over Ukraine funding.
  drawText('EUROPE - BRUSSELS', 28, 184, 2, RED);
  const leadHead = wrap('EU LEADERS FAIL TO AGREE UKRAINE FUNDS', 600, 4);
  drawLines(leadHead, 28, 208, 4, INK, 36);
  const leadDek = wrap(
    'After 12 hours of talks, leaders leave with no deal on the 2028-2034 budget or a 45bn euro loan for Ukraine. 24 states backed the loan. No final decision until December.',
    600,
    2,
  );
  drawLines(leadDek, 28, 208 + leadHead.length * 36 + 12, 2, INK, 20);
  const dekEnd = 208 + leadHead.length * 36 + 12 + leadDek.length * 20;
  fillRect(28, dekEnd + 14, 6, 30, RED);
  drawText('24 OF 27 STATES BACKED THE LOAN', 44, dekEnd + 20, 2, INK);
  iconEU(820, 300);
  const euCap = wrap('THE 2028-2034 BUDGET AND THE UKRAINE LOAN BOTH STALL', 320, 2);
  drawLines(euCap, 660, 372, 2, INK, 19);

  rule(436, 2, INK);

  // Second row: three Middle East and Europe stories.
  storyColumn(
    28, 452, 304, iconRefinery, 'MIDDLE EAST - SAUDI ARABIA', RED,
    'HOUTHI STRIKE HITS SAUDI REFINERY',
    'Aramco\u0027s Jazan refinery hit; one killed. Sanaa struck in reply.',
  );
  storyColumn(
    360, 452, 304, iconBlast, 'MIDDLE EAST - GAZA', RED,
    'ISRAELI STRIKES KILL 10 IN GAZA',
    'Ten Palestinians are dead, including Hamas official Khaled Abu Nada.',
  );
  storyColumn(
    692, 452, 304, iconDrone, 'EUROPE - UKRAINE', RED,
    'RUSSIA LAUNCHES 155 DRONES OVERNIGHT',
    'Defences down 110 drones; 27 sites hit. One killed in Zaporizhzhia.',
  );

  rule(712, 2, INK);

  // Third row: New Zealand and the oil market.
  drawText('OCEANIA - NEW ZEALAND', 28, 728, 2, TEAL);
  iconParliament(96, 806);
  const nzHead = wrap('NEW ZEALAND FACES A HUNG PARLIAMENT', 330, 3);
  drawLines(nzHead, 170, 752, 3, INK, 26);
  const nzDek = wrap(
    'Coalition holds 65 of 130 seats, one short of a majority. Luxon seeks a deal.',
    330,
    2,
  );
  drawLines(nzDek, 170, 752 + nzHead.length * 26 + 6, 2, INK, 18);

  drawText('ENERGY - STRAIT OF HORMUZ', 522, 728, 2, TEAL);
  iconOil(590, 806);
  const oilHead = wrap('TANKER ATTACKS PUSH OIL TOWARD $100', 330, 3);
  drawLines(oilHead, 664, 752, 3, INK, 26);
  const oilDek = wrap(
    'Brent nears $97.71 after tanker incidents in the strait.',
    330,
    2,
  );
  drawLines(oilDek, 664, 752 + oilHead.length * 26 + 6, 2, INK, 18);

  rule(898, 2, INK);

  // Ticker: more of the day, in one strip.
  fillRect(28, 910, W - 56, 66, INK);
  drawTextCentered('ALSO TODAY: GTA VI SMASHES RECORDS WITH $3.8BN IN DAY-ONE SALES', 28, 920, W - 56, 2, WHITE);
  drawTextCentered('EBOLA IN CONGO PASSES 12,021 CASES \u2022 THANKSGIVING STORMS CUT US POWER', 28, 941, W - 56, 2, WHITE);
  drawTextCentered('TRUMP PROPOSES TARIFFS ON 14 PARTNERS \u2022 DEPARDIEU TO STAND TRIAL IN PARIS', 28, 962, W - 56, 2, WHITE);

  // Footer: the date again, so the day is never in doubt.
  drawTextCentered('EVERY STORY FIRST REPORTED ON FRIDAY 27 NOVEMBER 2026', 0, 988, W, 2, INK);

  return encodePNG();
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), render());
