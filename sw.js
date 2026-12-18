// 离线缓存（Service Worker）。构建时复制到 dist/sw.js，并把 CACHE 名里的占位符换成 dist 内容的哈希。
// 第一次打开时把下面的文件全部存进缓存，以后从缓存打开（断网也能玩）。
// 重新构建并部署后，这个文件的内容（哈希）变了：浏览器在玩家打开游戏时发现新版本，后台下载好，
// 玩家下一次打开就是新版本，旧缓存自动删除。
const CACHE = 'burrpuzzle-aadefaa11782';
const PAGE = './'; // 游戏页面（dist/index.html）
const FILES = [PAGE, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async url => {
      const res = await fetch(url, { cache: 'reload' }); // 绕过浏览器的 HTTP 缓存，拿服务器上的最新文件
      if (!res.ok) throw new Error(url + ' ' + res.status);
      // 有的网站会把 index.html 重定向到 /，重定向过的响应不能直接用来回应页面打开，复制一份干净的再存
      await cache.put(url, res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
    }));
    await self.skipWaiting(); // 新版本下载好就接管，不等旧页面全部关掉
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('burrpuzzle-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate') {
    // 只接管游戏页面本身；同一网站上的其他网页照常走网络
    if (url.pathname !== scope && url.pathname !== scope + 'index.html') return;
    e.respondWith(caches.open(CACHE).then(c => c.match(PAGE)).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req)));
});
