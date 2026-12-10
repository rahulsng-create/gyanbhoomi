const CACHE_VERSION = "gyanbhoomi-shell-v2";
const PAGE_CACHE = "gyanbhoomi-pages-v2";
const SHELL = ["/gyanbhoomi/", "/gyanbhoomi/site.webmanifest", "/gyanbhoomi/assets/gyanbhoomi-symbol.svg", "/gyanbhoomi/assets/gyanbhoomi-favicon.svg"];
const OFFLINE_PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#103d36"><title>GyanBhoomi · Offline</title><body style="margin:0;background:#062f29;color:#f4f0df;font:16px/1.6 system-ui;display:grid;min-height:100vh;place-items:center;text-align:center"><main style="max-width:440px;padding:28px"><div style="font-size:48px;color:#e9b85f">ज्ञ</div><h1 style="color:#f0cf82">You're offline</h1><p>Previously opened GyanBhoomi pages may still be available. Reconnect to explore the full Knowledge Library.</p><button onclick="location.reload()" style="background:#e9b85f;color:#17352f;border:0;border-radius:10px;padding:12px 18px;font-weight:700">Try again</button></main></body></html>`;
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("gyanbhoomi-") && ![CACHE_VERSION, PAGE_CACHE].includes(key)).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", event => { if (event.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/admin") || url.pathname.includes("/auth")) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(PAGE_CACHE);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        const cached = await caches.match(request) || await caches.match("/gyanbhoomi/");
        if (cached) return cached;
        return new Response(OFFLINE_PAGE, {headers:{"Content-Type":"text/html; charset=utf-8"}});
      }
    })());
    return;
  }
  if (["style","script","image","font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      // Always prefer the current network version for executable code and styles.
      // Keep a cached copy only as an offline fallback.
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return cached || Response.error();
      }
    })());
  }
});