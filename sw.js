const CACHE = "pocket-comet-v1";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./src/css/style.css",
  "./src/js/game.js",
  "./src/js/ui.js",
  "./src/js/journal.js",
  "./src/js/quests.js",
  "./src/js/map.js",
  "./src/js/panels.js",
  "./src/js/story.js",
  "./src/js/avatar.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      ),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) =>
      cached ||
      fetch(e.request)
        .then((response) => {
          if (response.ok || response.type === "opaque") {
            const copy = response.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return response;
        })
        .catch(() =>
          e.request.url.startsWith(self.location.origin)
            ? caches.match("./index.html")
            : Response.error(),
        ),
    ),
  );
});
