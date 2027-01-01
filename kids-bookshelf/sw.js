/* kids-bookshelf — offline shell SW. Page, code and catalog come from the network first, so a
   corrected book shows up on the next visit; icons are cache-first. Offline, everything is cached. */
const CACHE = "vibe-kids-bookshelf-v11";
const SHELL = [
  "./", "./index.html", "./app.js?v=11", "./catalog.js?v=11", "./manifest.webmanifest", "./icon.svg",
  // crayon chip icons — precached so an installed PWA shows them offline first-open
  "./icons/gongryong.png", "./icons/uju.png", "./icons/dongmul.png", "./icons/gongju.png",
  "./icons/jadongcha.png", "./icons/talgeot.png", "./icons/geurim.png", "./icons/jamjari.png",
  "./icons/jayeon.png", "./icons/eumsik.png", "./icons/gajok.png", "./icons/chingu.png",
  "./icons/gamjeong.png", "./icons/ilsang.png", "./icons/hwansang.png", "./icons/moheom.png",
  "./icons/sutja.png", "./icons/yumeo.png",
  "./icons/mood-ttaseuthan.png", "./icons/mood-hakseup.png", "./icons/mood-janjan.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith(CACHE.replace(/-v\d+$/, "-")) && k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Never intercept cross-origin — skips Open Library covers (covers.openlibrary.org)
  // from caching; straight to network.
  if (new URL(req.url).origin !== self.location.origin) return;

  const put = r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; };

  if (/\.(png|svg)$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(put)));
    return;
  }
  e.respondWith(
    fetch(req).then(put).catch(() => caches.match(req, { ignoreSearch: req.mode === "navigate" })
      .then(m => m || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
