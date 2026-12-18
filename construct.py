#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
榫卯孔明锁·闯关版 —— 一键构建脚本

用法：
    python3 construct.py

作用：
    读取 src/ 下的模板、three.js 库、五个模块，
    拼装成单文件 HTML，输出到当前目录的 BurrPuzzle.html；
    同时生成 dist/（手机安装用的 PWA 版：index.html + manifest + 离线缓存 sw.js + 图标）。

改代码时只改 src/ 里的文件，改完重新运行本脚本即可。
"""
import hashlib
import os

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "src")
OUT = os.path.join(BASE, "BurrPuzzle.html")
DIST = os.path.join(BASE, "dist")
PWA = os.path.join(SRC, "pwa")
# 与 src/pwa/sw.js 里的 FILES 一致
ICONS = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "maskable-512.png"]


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def read_bytes(path):
    with open(path, "rb") as f:
        return f.read()


def build_dist(html):
    os.makedirs(os.path.join(DIST, "icons"), exist_ok=True)
    files = [
        ("index.html", html.encode("utf-8")),
        ("manifest.webmanifest", read_bytes(os.path.join(PWA, "manifest.webmanifest"))),
    ] + [("icons/" + n, read_bytes(os.path.join(PWA, "icons", n))) for n in ICONS]
    # 内容哈希写进 sw.js 的缓存名：内容一变，玩家那边就会更新到新版本
    h = hashlib.sha256()
    for _, data in files:
        h.update(data)
    sw = read(os.path.join(PWA, "sw.js")).replace("__BUILD__", h.hexdigest()[:12])
    files.append(("sw.js", sw.encode("utf-8")))
    for name, data in files:
        with open(os.path.join(DIST, *name.split("/")), "wb") as f:
            f.write(data)
    print("PWA 版 -> %s (%d 个文件)" % (DIST, len(files)))


def main():
    template = read(os.path.join(SRC, "template.html"))
    lib = read(os.path.join(SRC, "vendor", "three.min.js"))

    # 占位符与模块文件的对应关系
    modules = {
        "CLASSIC":    "mod_classic.js",
        "JOINERY":    "mod_joinery.js",
        "KNOT":       "mod_knot.js",
        "GALLERY":    "mod_gallery.js",
        "CONTROLLER": "mod_controller.js",
    }

    html = template.replace("__THREE_LIB__", lib)
    for token, filename in modules.items():
        placeholder = "/*__%s__*/" % token
        if placeholder not in html:
            raise RuntimeError("模板中找不到占位符: " + placeholder)
        html = html.replace(placeholder, read(os.path.join(SRC, "modules", filename)))

    with open(OUT, "w", encoding="utf-8", newline="") as f:
        f.write(html)

    print("构建完成 -> %s (%d 字节)" % (OUT, len(html.encode("utf-8"))))
    build_dist(html)


if __name__ == "__main__":
    main()
