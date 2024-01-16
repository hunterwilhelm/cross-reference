const cacheName = "dev-cross-reference-site-v2.1"
const contentToCache = [
    "",
    "index.html",
    "js/app.js",
    "js/cross-reference.js",
    "css/bootstrap.min.css",
    "data.json",
    "manifest.json",
    "images/",
    "images/icons/",
    "images/icons/favicon.ico",
    "images/icons/icon-100x100.png",
    "images/icons/icon-1024x1024.png",
    "images/icons/icon-114x114.png",
    "images/icons/icon-120x120.png",
    "images/icons/icon-128x128.png",
    "images/icons/icon-144x144.png",
    "images/icons/icon-152x152.png",
    "images/icons/icon-167x167.png",
    "images/icons/icon-172x172.png",
    "images/icons/icon-180x180.png",
    "images/icons/icon-196x196.png",
    "images/icons/icon-20x20.png",
    "images/icons/icon-256x256.png",
    "images/icons/icon-29x29.png",
    "images/icons/icon-32x32.png",
    "images/icons/icon-40x40.png",
    "images/icons/icon-48x48.png",
    "images/icons/icon-50x50.png",
    "images/icons/icon-512x512.png",
    "images/icons/icon-55x55.png",
    "images/icons/icon-57x57.png",
    "images/icons/icon-58x58.png",
    "images/icons/icon-60x60.png",
    "images/icons/icon-64x64.png",
    "images/icons/icon-72x72.png",
    "images/icons/icon-76x76.png",
    "images/icons/icon-80x80.png",
    "images/icons/icon-87x87.png",
    "images/icons/icon-88x88.png",
    "images/icons/icon-16x16.png",
    "images/icons/scripture-16x16.png",
    "images/icons/scripture-32x32.png",
    "images/screenshots/screenshot1.webp",
    "images/screenshots/screenshot2.webp",
]

self.addEventListener('install', (e) => {
    console.log('[Service Worker] Install');
    e.waitUntil((async () => {
        const cache = await caches.open(cacheName);
        console.log('[Service Worker] Caching all: app shell and content');
        await cache.addAll(contentToCache);
    })());
});

self.addEventListener("fetch", fetchEvent => {
    fetchEvent.respondWith(
        caches.match(fetchEvent.request).then(res => {
            return res || fetch(fetchEvent.request)
        }).catch((e) => {
            console.log("Error caught");
        })
    )
})
