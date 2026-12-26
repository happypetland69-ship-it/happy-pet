// เก็บไฟล์ของแอปไว้ใช้ออฟไลน์ — เปลี่ยนเลขเวอร์ชันทุกครั้งที่ปล่อยของใหม่
const CACHE = 'happypet-v2';
const FILES = [
  './',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/favicon.ico',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'css/base/base.css',
  'css/base/variables.css',
  'css/components/badge.css',
  'css/components/button.css',
  'css/components/dialog.css',
  'css/layout/page.css',
  'css/pages/account.css',
  'css/pages/gallery.css',
  'css/pages/home.css',
  'css/pages/id-card.css',
  'css/pages/vaccine.css',
  'css/pages/verify.css',
  'index.html',
  'js/components/confirm-dialog.js',
  'js/components/crop-dialog.js',
  'js/core/dom.js',
  'js/core/router.js',
  'js/core/session.js',
  'js/core/state.js',
  'js/core/storage.js',
  'js/data/constants.js',
  'js/data/pet.js',
  'js/data/vaccines.js',
  'js/features/account-data.js',
  'js/features/alerts.js',
  'js/features/auth.js',
  'js/features/delete-pet.js',
  'js/features/gallery.js',
  'js/features/home.js',
  'js/features/id-card.js',
  'js/features/pet-info.js',
  'js/features/profile.js',
  'js/features/theme.js',
  'js/features/vaccines.js',
  'js/features/verify.js',
  'js/main.js',
  'js/utils/crypto.js',
  'js/utils/format.js',
  'js/utils/validate.js',
  'js/vendor/qrcode.js',
  'manifest.webmanifest',
];
const FONT_ORIGINS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('happypet-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ออนไลน์ใช้ไฟล์ใหม่ล่าสุด ออฟไลน์ใช้ไฟล์ที่เก็บไว้
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const { origin } = new URL(request.url);
  if (request.method !== 'GET' || (origin !== location.origin && !FONT_ORIGINS.includes(origin)))
    return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok || response.type === 'opaque') {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        return request.mode === 'navigate' ? caches.match('index.html') : Response.error();
      }),
  );
});
