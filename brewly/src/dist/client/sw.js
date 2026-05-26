// Minimal pass-through service worker (PWA installability only).
self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
// No fetch handler: browser handles all requests normally (no stale cache).