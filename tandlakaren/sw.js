const CACHE = "vibe-tandlakaren-v3";
const SHELL = ["./", "./index.html", "./styles.css", "./data.js", "./clinic.js", "./head.js", "./mouth.js", "./tools.js", "./sound.js", "./main.js",
  "./manifest.webmanifest", "./icon.svg", "./assets/chefen.jpg", "./vendor/three.module.js", "./vendor/RoomEnvironment.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith("vibe-tandlakaren-") && k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});
// HTML och moduler ändras tillsammans: nät först, cache när nätet saknas. Vendor-filerna är låsta: cache först.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const fromNet = () => fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  });
  if (req.url.includes("/vendor/")) {
    e.respondWith(caches.match(req).then(m => m || fromNet()));
    return;
  }
  e.respondWith(fromNet().catch(() => caches.match(req).then(m =>
    m || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))));
});
