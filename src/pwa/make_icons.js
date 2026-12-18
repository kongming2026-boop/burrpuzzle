#!/usr/bin/env node
/**
 * 生成 PWA 图标（不依赖任何第三方库）。图标已生成好放在 src/pwa/icons/，
 * 只有想改图标样式时才需要运行：
 *     node src/pwa/make_icons.js
 *
 * 画法：六根木条拼成的孔明锁，按等轴测角度画成体素方块，深色背景。
 * 先在 4 倍分辨率上逐点涂色（画家算法，远的先画），再缩小取平均，得到平滑边缘。
 *
 * 输出（src/pwa/icons/）：
 *   icon-192.png / icon-512.png  一般用途：圆角方形，四角透明
 *   maskable-512.png             安卓自适应图标：铺满整张，图案在中央安全区内（系统会裁成圆形等）
 *   apple-touch-icon.png         iPhone 主屏幕图标 180×180：铺满整张（iOS 自己切圆角）
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, 'icons');
const SS = 4; // 超采样倍数

// ---- 孔明锁体素：8×8×8 网格，三对 2×2×8 木条 ----
// 每根木条：[轴, 另外两个轴的起点]，颜色取游戏里的木色
const BARS = [
  { box: [[0, 8], [3, 5], [2, 4]], color: [0xe2, 0xc0, 0x97] }, // 沿 X
  { box: [[0, 8], [3, 5], [4, 6]], color: [0xd2, 0xaa, 0x7c] },
  { box: [[2, 4], [0, 8], [3, 5]], color: [0xb7, 0x83, 0x58] }, // 沿 Y（竖）
  { box: [[4, 6], [0, 8], [3, 5]], color: [0xa6, 0x74, 0x4b] },
  { box: [[3, 5], [2, 4], [0, 8]], color: [0x8f, 0x60, 0x3d] }, // 沿 Z
  { box: [[3, 5], [4, 6], [0, 8]], color: [0x7f, 0x54, 0x34] },
];
const N = 8;
const grid = new Int8Array(N * N * N).fill(-1); // 体素属于哪根木条（先到先得）
const gi = (x, y, z) => (x * N + y) * N + z;
BARS.forEach((b, id) => {
  const [[x0, x1], [y0, y1], [z0, z1]] = b.box;
  for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) for (let z = z0; z < z1; z++)
    if (grid[gi(x, y, z)] < 0) grid[gi(x, y, z)] = id;
});
const filled = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N && grid[gi(x, y, z)] >= 0;

// 等轴测投影：从 (+1,+1,+1) 方向看，能看到 +X（右）、+Y（顶）、+Z（左）三个面
const C = N / 2;
function proj(x, y, z) {
  x -= C; y -= C; z -= C;
  return [(x - z) / Math.SQRT2, -(2 * y - x - z) / Math.sqrt(6)];
}
const R_MAX = 4.56; // 图案离中心最远的投影距离（单位：体素边长），用来定缩放
const SHADE = { top: 1.0, left: 0.84, right: 0.64 }; // 光从左上方来

// 收集所有可见面（远的先画）
const faces = [];
const order = [];
for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++)
  if (filled(x, y, z)) order.push([x, y, z]);
order.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
for (const [x, y, z] of order) {
  const id = grid[gi(x, y, z)];
  if (!filled(x + 1, y, z)) faces.push({ id, kind: 'right', pts: [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] });
  if (!filled(x, y + 1, z)) faces.push({ id, kind: 'top', pts: [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] });
  if (!filled(x, y, z + 1)) faces.push({ id, kind: 'left', pts: [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] });
}

// ---- 渲染一张图标 ----
// size：边长；fill：图案半径占边长的比例；round：圆角半径占边长的比例（0 = 铺满整张）
function render(size, fill, round) {
  const W = size * SS;
  const rgb = new Float32Array(W * W * 3);
  const alpha = new Float32Array(W * W);
  const ids = new Int16Array(W * W).fill(-1); // 每个采样点是哪根木条的哪种面（用来描边）

  // 背景：中心稍亮的深色径向渐变；圆角方形时四角透明
  const rr = round * W;
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, cx = px + .5, cy = py + .5;
    if (rr > 0) {
      const dx = Math.max(rr - cx, 0, cx - (W - rr)), dy = Math.max(rr - cy, 0, cy - (W - rr));
      if (dx * dx + dy * dy > rr * rr) continue;
    }
    const d = Math.hypot(cx - W / 2, cy - W * .46) / (W * .7);
    const t = Math.min(1, d);
    rgb[i * 3] = 0x2c + (0x14 - 0x2c) * t;
    rgb[i * 3 + 1] = 0x30 + (0x16 - 0x30) * t;
    rgb[i * 3 + 2] = 0x3a + (0x1b - 0x3a) * t;
    alpha[i] = 1;
  }

  // 木块面：凸四边形逐行扫描填充
  const scale = fill * W / R_MAX;
  const toPx = ([x, y, z]) => { const [sx, sy] = proj(x, y, z); return [W / 2 + sx * scale, W / 2 + sy * scale]; };
  faces.forEach(f => {
    const P = f.pts.map(toPx);
    const k = SHADE[f.kind], col = BARS[f.id].color.map(c => c * k);
    const fid = f.id * 3 + (f.kind === 'top' ? 0 : f.kind === 'left' ? 1 : 2);
    const ys = P.map(p => p[1]);
    const yA = Math.max(0, Math.ceil(Math.min(...ys) - .5)), yB = Math.min(W - 1, Math.floor(Math.max(...ys) - .5));
    for (let py = yA; py <= yB; py++) {
      const cy = py + .5; let xa = Infinity, xb = -Infinity;
      for (let e = 0; e < 4; e++) {
        const [x1, y1] = P[e], [x2, y2] = P[(e + 1) % 4];
        if ((cy < y1) === (cy < y2)) continue;
        const x = x1 + (cy - y1) / (y2 - y1) * (x2 - x1);
        if (x < xa) xa = x; if (x > xb) xb = x;
      }
      const pa = Math.max(0, Math.ceil(xa - .5)), pb = Math.min(W - 1, Math.floor(xb - .5));
      for (let px = pa; px <= pb; px++) {
        const i = py * W + px;
        rgb[i * 3] = col[0]; rgb[i * 3 + 1] = col[1]; rgb[i * 3 + 2] = col[2]; alpha[i] = 1; ids[i] = fid;
      }
    }
  });

  // 描边：不同木条之间、不同朝向的面之间加一道暗线（背景边缘不描）
  const w = Math.max(2, Math.round(SS * size / 256));
  const edge = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, v = ids[i];
    if (v < 0) continue;
    for (const [dx, dy] of [[w, 0], [-w, 0], [0, w], [0, -w]]) {
      const qx = px + dx, qy = py + dy;
      if (qx < 0 || qy < 0 || qx >= W || qy >= W) continue;
      const u = ids[qy * W + qx];
      if (u >= 0 && u !== v) { edge[i] = 1; break; }
    }
  }
  for (let i = 0; i < W * W; i++) if (edge[i]) { rgb[i * 3] *= .55; rgb[i * 3 + 1] *= .55; rgb[i * 3 + 2] *= .55; }

  // 缩小：每 SS×SS 个采样点取平均（按不透明度加权）
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const i = (y * SS + sy) * W + x * SS + sx, al = alpha[i];
      r += rgb[i * 3] * al; g += rgb[i * 3 + 1] * al; b += rgb[i * 3 + 2] * al; a += al;
    }
    const o = (y * size + x) * 4;
    if (a > 0) { out[o] = Math.round(r / a); out[o + 1] = Math.round(g / a); out[o + 2] = Math.round(b / a); }
    out[o + 3] = Math.round(a / (SS * SS) * 255);
  }
  return out;
}

// ---- PNG 编码（RGBA 8 位，不依赖第三方库） ----
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

fs.mkdirSync(OUT, { recursive: true });
const ICONS = [
  ['icon-192.png', 192, .38, .2],
  ['icon-512.png', 512, .38, .2],
  ['maskable-512.png', 512, .33, 0],   // 安全区：中心半径 40% 的圆内
  ['apple-touch-icon.png', 180, .37, 0],
];
for (const [name, size, fill, round] of ICONS) {
  const buf = png(size, render(size, fill, round));
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log(`${name}  ${size}×${size}  ${buf.length} 字节`);
}
