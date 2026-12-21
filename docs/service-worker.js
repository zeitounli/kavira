const CACHE_NAME = "kavira-v3-cache-v2";
const ASSETS = [
  "./v3.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .catch((err) => console.error("Cache install failed:", err))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // فقط GET را کش کن
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // درخواست‌های Worker (API) را کش نکن — همیشه آنلاین
  if (url.origin.includes("workers.dev")) return;

  // برای فایل‌های GitHub Pages: Cache First, then Network
  if (url.origin.includes("github.io")) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const fetchPromise = fetch(req)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // بقیه‌ی درخواست‌ها: Network First
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});
