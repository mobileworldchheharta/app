// MW Owner — chhota service worker (sirf install ke liye). Kuch cache nahi karta.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});
