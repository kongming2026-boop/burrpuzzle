#!/usr/bin/env node
/**
 * 榫卯孔明锁·闯关版 —— 一键构建脚本 (Node 版)
 *
 * 用法：
 *     node construct.js
 *
 * 作用：与 construct.py 相同，把 src/ 下的模板 + 库 + 五个模块
 * 拼装成单文件 HTML，输出到当前目录的 BurrPuzzle.html；
 * 同时生成 dist/（手机安装用的 PWA 版：index.html + manifest + 离线缓存 sw.js + 图标）。
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BASE = __dirname;
const SRC = path.join(BASE, 'src');
const OUT = path.join(BASE, 'BurrPuzzle.html');
const DIST = path.join(BASE, 'dist');
const PWA = path.join(SRC, 'pwa');
// 与 src/pwa/sw.js 里的 FILES 一致
const ICONS = ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];

const read = (p) => fs.readFileSync(p, 'utf8');

function buildDist(html) {
  fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });
  const files = [
    ['index.html', Buffer.from(html, 'utf8')],
    ['manifest.webmanifest', fs.readFileSync(path.join(PWA, 'manifest.webmanifest'))],
    ...ICONS.map((n) => ['icons/' + n, fs.readFileSync(path.join(PWA, 'icons', n))]),
  ];
  // 内容哈希写进 sw.js 的缓存名：内容一变，玩家那边就会更新到新版本
  const hash = crypto.createHash('sha256');
  for (const [, data] of files) hash.update(data);
  const sw = read(path.join(PWA, 'sw.js')).split('__BUILD__').join(hash.digest('hex').slice(0, 12));
  files.push(['sw.js', Buffer.from(sw, 'utf8')]);
  for (const [name, data] of files) fs.writeFileSync(path.join(DIST, ...name.split('/')), data);
  console.log(`PWA 版 -> ${DIST} (${files.length} 个文件)`);
}

function main() {
  let html = read(path.join(SRC, 'template.html'));
  const lib = read(path.join(SRC, 'vendor', 'three.min.js'));

  const modules = {
    CLASSIC: 'mod_classic.js',
    JOINERY: 'mod_joinery.js',
    KNOT: 'mod_knot.js',
    GALLERY: 'mod_gallery.js',
    CONTROLLER: 'mod_controller.js',
  };

  html = html.replace('__THREE_LIB__', () => lib);
  for (const [token, filename] of Object.entries(modules)) {
    const placeholder = `/*__${token}__*/`;
    if (!html.includes(placeholder)) {
      throw new Error('模板中找不到占位符: ' + placeholder);
    }
    html = html.replace(placeholder, () => read(path.join(SRC, 'modules', filename)));
  }

  fs.writeFileSync(OUT, html, 'utf8');
  console.log(`构建完成 -> ${OUT} (${Buffer.byteLength(html, 'utf8')} 字节)`);
  buildDist(html);
}

main();
