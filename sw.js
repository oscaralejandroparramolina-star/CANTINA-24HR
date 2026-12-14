// Service worker minimo: permite instalar la app y abrir la pantalla aunque no haya internet.
const CACHE = "cantina-v1";
const BASE = new URL("./", self.location).pathname;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE, BASE + "manifest.webmanifest"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Datos de Supabase y la libreria: siempre de la red (no cachear).
  if (url.origin !== self.location.origin) return;
  // La pagina: red primero, y si no hay internet, la version guardada.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => {
      caches.open(CACHE).then((c) => c.put(BASE, r.clone()));
      return r;
    }).catch(() => caches.match(BASE)));
    return;
  }
  // Iconos y demas: guardado primero.
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
