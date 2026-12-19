#!/usr/bin/env node
/**
 * 图解锁体素关卡检查：node tools/check_vox.js
 *
 * 读取 src/modules/mod_gallery.js，对所有用 voxPart() 建模的关卡检查：
 *   1. 木件之间没有重叠的格子；
 *   2. 每个木件的格子连成一体（不会散成两块）；
 *   3. 开局时哪些木件能动一格（应当只有第一步要动的那根）；
 *   4. 每一步按整格移动，路径上不碰到任何木件（包括已经取出、摆在旁边的）。
 * 有问题时退出码为 1。
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const SRC = process.argv[2] || path.join(__dirname, '..', 'src', 'modules', 'mod_gallery.js');
const K = (x, y, z) => x + ',' + y + ',' + z;
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const DNAME = ['x+', 'x-', 'y+', 'y-', 'z+', 'z-'];

function overlaps(pcs) {
  const seen = new Map(), bad = [];
  pcs.forEach((cells, i) => cells.forEach(c => { const k = K(...c); if (seen.has(k)) bad.push([seen.get(k), i, k]); else seen.set(k, i); }));
  return bad;
}
function connected(cells) {
  const s = new Set(cells.map(c => K(...c))), vis = new Set([K(...cells[0])]), st = [cells[0]];
  while (st.length) {
    const [x, y, z] = st.pop();
    for (const d of DIRS) { const n = [x + d[0], y + d[1], z + d[2]], k = K(...n); if (s.has(k) && !vis.has(k)) { vis.add(k); st.push(n); } }
  }
  return vis.size === s.size;
}
function occupied(pcs, off, except) {
  const occ = new Set();
  pcs.forEach((cells, j) => { if (j !== except) cells.forEach(c => occ.add(K(c[0] + off[j][0], c[1] + off[j][1], c[2] + off[j][2]))); });
  return occ;
}

// 在沙盒里执行模块源码：建模函数换成只记录格子的替身，不需要 three.js
const code = fs.readFileSync(SRC, 'utf8');
const ctx = { console, Math, Set, Map, Number, String, Array, Object, JSON,
  mat: () => ({}), M: [{}, {}, {}], TEX: {}, THREE: {}, group: k => ({ userData: { key: k }, add() {} }), box() {} };
vm.createContext(ctx);
vm.runInContext(code + '\n;globalThis.__G=G;globalThis.__VOX=VOX;', ctx);
const VOX = ctx.__VOX;
let rec = null;
ctx.voxPart = (key, cells) => { if (rec) rec.push({ key, cells: cells.map(c => c.slice()) }); return { userData: { key } }; };

let problems = 0, levels = 0;
for (const lv of ctx.__G) {
  rec = [];
  let built;
  try { built = lv.build({ add() {} }); } catch (e) { continue; } // 非体素关卡会用到 three.js，跳过
  if (!rec.length) continue;
  levels++;
  const names = rec.map(r => r.key), pcs = rec.map(r => r.cells), out = [];
  const ov = overlaps(pcs);
  out.push('重叠：' + (ov.length ? ov.map(o => names[o[0]] + '/' + names[o[1]] + ' @' + o[2]).join('  ') : '无'));
  const disc = names.filter((n, i) => !connected(pcs[i]));
  out.push('连成一体：' + (disc.length ? '否 ' + disc.join(',') : '全部'));
  problems += ov.length + disc.length;
  const zero = pcs.map(() => [0, 0, 0]), mv = [];
  pcs.forEach((cells, i) => {
    const occ = occupied(pcs, zero, i);
    DIRS.forEach((d, di) => { if (cells.every(c => !occ.has(K(c[0] + d[0], c[1] + d[1], c[2] + d[2])))) mv.push(names[i] + ' ' + DNAME[di]); });
  });
  out.push('开局能动：' + (mv.join('，') || '无'));
  const off = pcs.map(() => [0, 0, 0]);
  built.steps.forEach((s, si) => {
    const i = names.indexOf(s.part);
    if (i < 0 || !s.d || s.rot) { out.push(`第 ${si + 1} 步：不是体素平移，未检查`); problems++; return; }
    const v = s.d.map(x => x / VOX), vr = v.map(Math.round);
    if (v.some((x, k) => Math.abs(x - vr[k]) > 1e-6) || vr.filter(Boolean).length !== 1) { out.push(`第 ${si + 1} 步：不是沿一个轴的整格移动`); problems++; return; }
    const ax = vr.findIndex(Boolean), n = Math.abs(vr[ax]), dir = Math.sign(vr[ax]);
    const occ = occupied(pcs, off, i);
    let hit = 0;
    for (let t = 1; t <= n && !hit; t++) {
      const o = off[i].slice(); o[ax] += dir * t;
      if (pcs[i].some(c => occ.has(K(c[0] + o[0], c[1] + o[1], c[2] + o[2])))) hit = t;
    }
    off[i][ax] += dir * n;
    out.push(`第 ${si + 1} 步：${s.part} ${'xyz'[ax]}${dir > 0 ? '+' : '-'}${n} 格  ${hit ? '第 ' + hit + ' 格碰撞！' : '通过'}  「${s.label}」`);
    if (hit) problems++;
  });
  console.log('== ' + lv.name + '\n  ' + out.join('\n  '));
}
console.log(levels ? (problems ? `有 ${problems} 处问题` : `${levels} 个体素关卡全部通过`) : '没有找到体素关卡');
process.exitCode = problems ? 1 : 0;
