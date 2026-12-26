// Hamster vs. Croissant: The Wordless Rescue.
// A tiny determined hamster drags a giant croissant across a cozy kitchen
// counter. No words anywhere: the strain, the rope and the crumbs tell it.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1200;
const H = 800;
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const C = {
  wall: [247, 231, 205] as RGB,
  wallShade: [238, 214, 182] as RGB,
  tile: [226, 198, 164] as RGB,
  counter: [166, 106, 66] as RGB,
  counterDark: [132, 80, 48] as RGB,
  counterLight: [196, 138, 92] as RGB,
  woodLine: [120, 72, 42] as RGB,
  croissant: [222, 150, 62] as RGB,
  croissantLight: [244, 183, 92] as RGB,
  croissantDark: [178, 104, 38] as RGB,
  croissantDeep: [140, 76, 28] as RGB,
  hamster: [240, 196, 140] as RGB,
  hamsterLight: [252, 231, 199] as RGB,
  hamsterDark: [196, 140, 92] as RGB,
  pink: [244, 160, 160] as RGB,
  ink: [62, 40, 28] as RGB,
  rope: [150, 64, 52] as RGB,
  ropeDark: [116, 44, 38] as RGB,
  sweat: [110, 180, 220] as RGB,
  leaf: [110, 168, 96] as RGB,
  leafDark: [78, 132, 70] as RGB,
  jam: [188, 52, 72] as RGB,
  glass: [214, 232, 236] as RGB,
  cream: [255, 250, 238] as RGB,
  sun: [250, 205, 110] as RGB,
  shadow: [120, 78, 50] as RGB,
};

function set(x: number, y: number, c: RGB) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function blend(x: number, y: number, c: RGB, a: number) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}
function rect(x0: number, y0: number, x1: number, y1: number, c: RGB) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1 | 0); y++)
    for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1 | 0); x++) set(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0, a = 1) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const ext = Math.max(rx, ry) + 2;
  for (let y = Math.floor(cy - ext); y < cy + ext; y++)
    for (let x = Math.floor(cx - ext); x < cx + ext; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) {
        if (a >= 1) set(x, y, c);
        else blend(x, y, c, a);
      }
    }
}
function ring(cx: number, cy: number, rx: number, ry: number, thick: number, c: RGB, rot = 0) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const ext = Math.max(rx, ry) + thick + 2;
  for (let y = Math.floor(cy - ext); y < cy + ext; y++)
    for (let x = Math.floor(cx - ext); x < cx + ext; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      const d = Math.sqrt(u * u + v * v);
      if (Math.abs(d - 1) * Math.min(rx, ry) <= thick) set(x, y, c);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, thick: number, c: RGB) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, thick, thick, c);
  }
}
function curve(points: [number, number][], thick: number, c: RGB) {
  for (let i = 0; i < points.length - 1; i++)
    line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], thick, c);
}
function drop(x: number, y: number, s: number, c: RGB) {
  ellipse(x, y, s * 0.62, s * 0.8, c);
  for (let i = 0; i < s; i++) {
    const wdt = s * 0.62 * (1 - i / s);
    rect(x - wdt, y - s * 0.8 - i, x + wdt, y - s * 0.8 - i + 1, c);
  }
  ellipse(x - s * 0.2, y + s * 0.1, s * 0.16, s * 0.28, C.cream);
}

// --- kitchen ---
rect(0, 0, W, H, C.wall);
for (let y = 0; y < 560; y += 56)
  for (let x = (y / 56) % 2 ? -60 : 0; x < W; x += 120)
    ring(x + 60, y + 28, 58, 26, 1.4, C.tile);
rect(0, 540, W, H, C.counter);
rect(0, 540, W, 566, C.counterLight);
for (let i = 0; i < 7; i++) line(0, 596 + i * 34, W, 586 + i * 34, 2, C.woodLine);
rect(0, 540, W, 548, C.counterDark);

// window with morning sun, top right
rect(880, 56, 1130, 320, C.cream);
rect(896, 72, 1114, 304, [190, 224, 238]);
ellipse(1046, 140, 44, 44, C.sun);
ellipse(950, 250, 90, 34, C.leaf);
ellipse(1060, 268, 96, 30, C.leafDark);
rect(996, 72, 1012, 304, C.cream);
rect(896, 180, 1114, 194, C.cream);
rect(864, 320, 1146, 340, C.counterLight);

// shelf with jam jar and mug, top left
rect(70, 238, 430, 256, C.counter);
rect(96, 256, 112, 292, C.counterDark);
rect(388, 256, 404, 292, C.counterDark);
rect(128, 150, 208, 238, C.glass);
rect(136, 176, 200, 230, C.jam);
rect(122, 132, 214, 154, C.rope);
ellipse(168, 202, 20, 14, [216, 96, 110]);
rect(258, 168, 338, 238, [96, 150, 180]);
rect(258, 168, 338, 188, [76, 126, 156]);
ring(356, 204, 26, 30, 8, [96, 150, 180]);
ellipse(298, 174, 34, 8, [70, 44, 30]);

// hanging plant
line(560, 0, 560, 84, 3, C.ropeDark);
ellipse(560, 116, 54, 40, [196, 110, 72]);
rect(506, 84, 614, 108, [172, 92, 58]);
for (const [x, y, r] of [
  [512, 70, -0.7], [548, 52, -0.25], [586, 54, 0.3], [616, 76, 0.75], [530, 96, -0.9], [598, 98, 0.9],
] as [number, number, number][])
  ellipse(x, y, 34, 15, C.leaf, r);

// soft shadows on the counter
ellipse(760, 676, 330, 34, C.shadow, 0, 0.45);
ellipse(300, 676, 130, 22, C.shadow, 0, 0.45);

// --- the giant croissant (right, being dragged left) ---
// crescent of overlapping golden segments, fat middle, tapered curled ends
const segments: [number, number, number, number, number][] = [
  [496, 562, 58, 44, 0.95],
  [548, 530, 82, 62, 0.62],
  [644, 492, 106, 80, 0.3],
  [758, 482, 124, 92, 0.02],
  [872, 498, 108, 82, -0.3],
  [962, 540, 84, 64, -0.62],
  [1000, 570, 58, 44, -0.95],
];
for (const [x, y, rx, ry, r] of segments) ellipse(x, y, rx, ry, C.croissantDark, r);
for (const [x, y, rx, ry, r] of segments) ellipse(x, y - 8, rx - 8, ry - 8, C.croissant, r);
for (const [x, y, rx, ry, r] of segments)
  ellipse(x - rx * 0.22, y - ry * 0.42, rx * 0.52, ry * 0.34, C.croissantLight, r);
// flaky score lines across each segment
for (const [x, y, rx, ry, r] of segments) {
  const dx = Math.sin(r) * ry * 0.5;
  const dy = Math.cos(r) * ry * 0.5;
  curve([[x - dx, y - dy - 4], [x + ry * 0.18, y - 10], [x + dx, y + dy - 4]], 4.4, C.croissantDeep);
  curve([[x - dx * 0.72, y - dy * 0.72 - 18], [x + ry * 0.12, y - 24], [x + dx * 0.72, y + dy * 0.72 - 18]], 3, C.croissantLight);
}
// toasted speckles
let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
for (let i = 0; i < 42; i++) {
  const [x, y, rx, ry] = segments[Math.floor(rnd() * segments.length)];
  const a = rnd() * Math.PI * 2;
  const d = Math.sqrt(rnd()) * 0.78;
  ellipse(x + Math.cos(a) * rx * d, y - 8 + Math.sin(a) * ry * d, 4 + rnd() * 5, 2.6 + rnd() * 3, C.croissantDeep, a);
}
// crumbs trailing behind the drag path
for (let i = 0; i < 46; i++) {
  const x = 430 + rnd() * 640;
  const y = 660 + rnd() * 44;
  ellipse(x, y, 3 + rnd() * 7, 2 + rnd() * 4, rnd() > 0.5 ? C.croissant : C.croissantDark, rnd() * 3);
}
// drag scuffs on the counter
for (let i = 0; i < 5; i++)
  curve([[470 + i * 8, 664 + i * 7], [700, 656 + i * 7], [980, 664 + i * 7]], 2.2, C.woodLine);

// --- rope from croissant tip to hamster paws ---
curve([[500, 566], [438, 548], [386, 536], [348, 528]], 7, C.ropeDark);
curve([[500, 566], [438, 548], [386, 536], [348, 528]], 4.4, C.rope);
ellipse(504, 570, 20, 15, C.ropeDark, 0.7);
ellipse(504, 570, 13, 9, C.rope, 0.7);
// motion / strain lines
for (const [x0, y0, x1, y1] of [
  [452, 470, 512, 452], [438, 512, 506, 500], [1060, 470, 1112, 452], [1076, 524, 1130, 516],
] as [number, number, number, number][])
  line(x0, y0, x1, y1, 4, C.hamsterDark);

// --- the tiny hamster (left, leaning back, heaving) ---
// feet braced
ellipse(238, 664, 34, 13, C.hamsterDark, -0.12);
ellipse(322, 668, 36, 13, C.hamsterDark, 0.1);
for (const fx of [216, 238, 300, 324]) line(fx, 656, fx - 4, 668, 3, C.ink);
// round body tilted back
ellipse(282, 574, 88, 96, C.hamsterDark, 0.34);
ellipse(282, 566, 82, 90, C.hamster, 0.34);
ellipse(300, 596, 52, 62, C.hamsterLight, 0.34);
// head, cheeks puffed with effort
ellipse(258, 452, 74, 66, C.hamsterDark, 0.2);
ellipse(258, 446, 69, 61, C.hamster, 0.2);
ellipse(216, 486, 30, 24, C.hamsterLight);
ellipse(302, 482, 30, 24, C.hamsterLight);
ellipse(196, 472, 17, 12, C.pink);
ellipse(322, 466, 17, 12, C.pink);
// ears, one flopped from the strain
ellipse(206, 396, 26, 30, C.hamsterDark, -0.35);
ellipse(206, 398, 15, 19, C.pink, -0.35);
ellipse(316, 392, 30, 18, C.hamsterDark, 0.95);
ellipse(318, 394, 18, 10, C.pink, 0.95);
// squeezed-shut determined eyes and gritted mouth
curve([[216, 446], [234, 438], [252, 446]], 5, C.ink);
curve([[272, 442], [290, 434], [308, 442]], 5, C.ink);
ellipse(260, 470, 9, 7, C.rope);
curve([[238, 496], [260, 490], [284, 496]], 4.4, C.ink);
for (const tx of [248, 260, 272]) line(tx, 492, tx, 500, 2.6, C.ink);
// whiskers trembling
for (const [x0, y0, x1, y1] of [
  [214, 474, 158, 462], [214, 486, 160, 492], [308, 470, 362, 456], [308, 482, 360, 490],
] as [number, number, number, number][])
  line(x0, y0, x1, y1, 2.4, C.ink);
// arms stretched forward gripping the rope
line(330, 540, 356, 530, 17, C.hamsterDark);
line(330, 540, 356, 530, 13, C.hamster);
line(322, 568, 350, 544, 16, C.hamsterDark);
line(322, 568, 350, 544, 12, C.hamster);
ellipse(356, 528, 17, 14, C.hamsterLight, 0.4);
ellipse(350, 546, 16, 13, C.hamsterLight, 0.4);
for (const [x, y] of [[364, 520], [368, 532], [358, 554]] as [number, number][])
  line(x, y, x + 8, y + 3, 3, C.ink);
// sweat drops flying off
drop(168, 420, 17, C.sweat);
drop(356, 404, 14, C.sweat);
drop(146, 486, 12, C.sweat);
drop(392, 452, 11, C.sweat);
// little tail
ellipse(202, 622, 20, 16, C.hamsterLight, -0.4);

// a second, normal-sized croissant ignored on a plate: scale gag
ellipse(1052, 690, 96, 20, C.cream);
ellipse(1052, 686, 96, 20, C.glass);
ellipse(1052, 668, 52, 26, C.croissantDark, -0.15);
ellipse(1052, 662, 46, 22, C.croissant, -0.15);
ellipse(1036, 654, 24, 10, C.croissantLight, -0.15);
line(1052, 644, 1052, 680, 3.4, C.croissantDeep);

// --- PNG encode (RGB, filter 0) ---
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set(new TextEncoder().encode(type), 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
const raw = new Uint8Array(H * (1 + W * 3));
for (let y = 0; y < H; y++) raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
const ihdr = new Uint8Array(13);
const ihdrView = new DataView(ihdr.buffer);
ihdrView.setUint32(0, W);
ihdrView.setUint32(4, H);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // truecolor
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`entry.png ${W}x${H} ${png.length} bytes`);
