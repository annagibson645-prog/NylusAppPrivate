// Minimal service worker: makes the site installable and lets pages you have
// already opened load offline. Nothing is precached (the site has ~16k pages),
// and the big generated /data/ JSON is never stored.
const CACHE = "nylus-v2";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.includes("/data/")) return;

  const save = (res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  };

  // Only the hashed build files never change. Everything else (pages and
  // their page data) goes to the network first so deleted pages disappear.
  if (!url.pathname.includes("/_next/static/")) {
    // Network first, fall back to cache when offline.
    e.respondWith(fetch(req).then(save).catch(() => caches.match(req)));
  } else {
    // Hashed scripts, styles, fonts: cache first, refresh in the background.
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then(save).catch(() => hit);
        return hit || net;
      })
    );
  }
});
