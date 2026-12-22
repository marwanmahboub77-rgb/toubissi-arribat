const CACHE_NAME = 'toubissi-v14';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './style.css?v=14',
    './app.js?v=14',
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

// مسح الكاش القديم (v13 واللي قبلو) أوتوماتيكياً
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// جلب البيانات من الأنترنت أولاً (Network First) باش ديما يبان آخر تحديث
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                // حفظ نسخة جديدة فـ الكاش إذا كانت الإستجابة صحيحة
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                // إلا ما كانش الأنترنت، جبد من الكاش
                return caches.match(event.request);
            })
    );
});
