/* أمنة — offline shell */
const CACHE = 'amanah-v50';
/* أصوات الأزرار: بنخزنها مع القشرة عشان تشتغل أوفلاين */
const SOUNDS = [
    './sounds/welcome.mp3',
    './sounds/ic_quran.mp3',
    './sounds/ic_adhkar.mp3',
    './sounds/ic_istighfar.mp3',
    './sounds/ic_subha.mp3',
    './sounds/ic_tafsir.mp3',
    './sounds/ic_hadith.mp3',
    './sounds/ic_ruqyah.mp3',
    './sounds/ic_sharawi.mp3',
    './sounds/ic_tajweed.mp3',
    './sounds/ic_amer.mp3',
    './sounds/ic_salat_nabi.mp3',
    './sounds/ic_radio.mp3',
    './sounds/tab_home.mp3',
    './sounds/tab_times.mp3',
    './sounds/tab_video.mp3',
];
const SHELL = ['./', './index.html', './manifest.webmanifest', ...SOUNDS];

self.addEventListener('install', (event) => {
    /* مش بناخد مكان النسخة القديمة لوحدنا: المستخدم بيدوس «تحديث» */

    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL).catch(() => undefined)));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    );
    self.clients.claim();
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    const sameOrigin = url.origin === self.location.origin;
    if (!sameOrigin) return;

    const isData = url.pathname.startsWith('/api/tafsir') || url.pathname.startsWith('/api/hadith');
    if (isData) {
        event.respondWith(
            caches.match(request).then((hit) => {
                if (hit) return hit;
                return fetch(request).then((response) => {
                    if (response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
                    }
                    return response;
                });
            })
        );
        return;
    }

    const isAudio = /\.mp3$/i.test(url.pathname);
    if (isAudio) {
        event.respondWith(
            caches.match(request).then((hit) => {
                if (hit) return hit;
                return fetch(request).then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
                    return response;
                });
            })
        );
        return;
    }

    const isPage = request.mode === 'navigate';
    event.respondWith(
        fetch(isPage ? new Request(request, { cache: 'no-store' }) : request)
            .then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
                return response;
            })
            .catch(() => caches.match(request).then((hit) => hit || caches.match('./index.html')))
    );
});

/* ============================================================
   تنبيه الأذان والموبايل مقفول
   الإشعار بييجي من عامل أمنة، وهنا بنعرضه وبنفتح صفحة المواقيت لما يتدوس عليه.
   ============================================================ */

self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch (error) {
        data = {};
    }
    const title = (data && data.title) || 'أمنة';
    const options = {
        body: (data && data.body) || '',
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag: (data && data.tag) || 'amanah-prayer',
        renotify: true,
        lang: 'ar',
        dir: 'rtl',
        vibrate: [90, 60, 90],
        data: { url: (data && data.url) || './#/prayer' },
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || './#/prayer';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
            for (const client of list) {
                if ('focus' in client) {
                    if (client.navigate) {
                        try {
                            client.navigate(url);
                        } catch (error) {
                            /* لو مش عارفين نوجّهه، بنركّز عليه بس */
                        }
                    }
                    return client.focus();
                }
            }
            return self.clients.openWindow(url);
        })
    );
});
