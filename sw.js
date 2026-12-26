'use strict';

/* 寰时 · PWA Service Worker
 * 策略：
 * - 安装时预缓存页面外壳、脚本样式、图标、九张地标图和版权页
 * - 同源请求走 network-first，成功后顺手更新缓存
 * - 离线时回退缓存；页面导航找不到缓存时再回退到 index.html
 * - 跨域请求（Open-Meteo 天气）不拦截；天气缓存由 app.js 的 localStorage 负责
 * 以后修改静态资源或预缓存列表时，把 CACHE_NAME 的版本号加一。
 */

const CACHE_PREFIX = 'huanshi-shell-';
const CACHE_NAME = 'huanshi-shell-v1';
const scope = self.registration.scope;
const url = (path) => new URL(path, scope).href;
const INDEX_URL = url('index.html');

const APP_SHELL = [
  url('./'),
  url('index.html'),
  url('styles.css'),
  url('app.js'),
  url('favicon.svg'),
  url('manifest.webmanifest'),
  url('credits.html'),
  url('assets/icons/icon-192.png'),
  url('assets/icons/icon-512.png'),
  url('assets/icons/icon-maskable-512.png'),
  url('assets/icons/apple-touch-icon.png'),
  url('assets/landmarks/shanghai.webp?v=8'),
  url('assets/landmarks/tokyo.webp?v=8'),
  url('assets/landmarks/singapore.webp?v=8'),
  url('assets/landmarks/sydney.webp?v=8'),
  url('assets/landmarks/dubai.webp?v=8'),
  url('assets/landmarks/london.webp?v=8'),
  url('assets/landmarks/new-york.webp?v=8'),
  url('assets/landmarks/los-angeles.webp?v=8'),
  url('assets/landmarks/sao-paulo.webp?v=8'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        const isDirectory = request.mode === 'navigate' && requestUrl.pathname.endsWith('/');
        await cache.put(isDirectory ? INDEX_URL : request, response.clone());
      }
      return response;
    } catch {
      const cache = await caches.open(CACHE_NAME);
      const cached =
        (await cache.match(request, { ignoreSearch: true })) ||
        (request.mode === 'navigate' ? await cache.match(INDEX_URL) : null);
      if (cached) return cached;
      return request.mode === 'navigate'
        ? new Response('页面暂不可用，请联网后重试。', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          })
        : new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
