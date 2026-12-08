/* أمنة — offline shell */
const CACHE = 'amanah-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL).catch(() => undefined)));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    const sameOrigin = url.origin === self.location.origin;
    if (!sameOrigin) return;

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
