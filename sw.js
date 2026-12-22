const CACHE_NAME = 'toubissi-v19';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './style.css?v=19',
    './app.js?v=19',
    './manifest.json'
];

// تثبيت Service Worker وحفظ الملفات الأساسية
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// مسح الكاش القديم أوتوماتيكياً وتفعيل النسخة الجديدة
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// جلب الملفات (Network First لملفات التطبيق باش ديما تاخد آخر نسخة)
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    event.respondWith(
        fetch(event.request)
            .then((res) => {
                const clone = res.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                return res;
            })
            .catch(() => caches.match(event.request))
    );
});
