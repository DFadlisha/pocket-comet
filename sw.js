const CACHE = "pocket-comet-v3";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./src/css/style.css?v=3",
  "./src/js/audio.js?v=3",
  "./src/js/game.js?v=3",
  "./src/js/home.js?v=3",
  "./src/js/ui.js?v=3",
  "./src/js/journal.js?v=3",
  "./src/js/quests.js?v=3",
  "./src/js/map.js?v=3",
  "./src/js/panels.js?v=3",
  "./src/js/story.js?v=3",
  "./src/js/avatar.js?v=3",
  "./src/js/tutorial.js?v=3",
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      c.addAll(CORE).catch(() => Promise.resolve()),
    ),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

// Network-first for same-origin app shell so deployments always show up immediately,
// with cache fallback when offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const sameOrigin = e.request.url.startsWith(self.location.origin);
  if (sameOrigin) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(e.request)
            .then((cached) => cached || caches.match("./index.html")),
        ),
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(
      (cached) =>
        cached ||
        fetch(e.request).then((response) => {
          if (response.ok || response.type === "opaque") {
            const copy = response.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return response;
        }),
    ),
  );
});
