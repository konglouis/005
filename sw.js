/* =====================================================================
   CCNA 200-301 All-in-One — Service Worker (Hybrid Offline PWA)
   - App Shell + 3,278 text cards cached automatically for full offline use
   - 460 exhibit images cached on-demand ("view-to-cache") + 1-click full pack
   - Preserves ccna-images-v1 across app updates so offline images survive upgrades
   - Controlled update via SKIP_WAITING (never interrupts an active Mock Exam)
   ===================================================================== */
const SHELL_CACHE = "ccna-shell-v37-17";
const IMG_CACHE = "ccna-images-v1";

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./styles/main.css",
  "./styles/apple-polish.css",
  "./styles/pwa-upgrade.css",
  "./js/storage-idb.js",
  "./js/pwa.js",
  "./js/session-history.js",
  "./js/micro-labs.js",
  "./js/concept-visuals.js",
  "./js/app.js",
  "./js/pomodoro.js",
  "./js/mobile-ux.js",
  "./js/icons.js",
  "./js/bootstrap.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon.svg",
  "./data/meta.json",
  "./data/vocab.json",
  "./data/exam.json",
  "./data/jeremy.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => {
      return cache.addAll(SHELL_ASSETS.map((url) => new Request(url, { cache: "reload" })));
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== IMG_CACHE)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Never intercept cross-origin requests (GitHub Gist API, Translate, AI, Fonts)
  if (url.origin !== self.location.origin) return;

  // 1. Exhibit images: Cache-first + auto-cache on view (hybrid offline strategy)
  if (url.pathname.includes("/assets/img/")) {
    event.respondWith(
      caches.open(IMG_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((resp) => {
            if (resp && resp.ok) {
              cache.put(req, resp.clone()).catch(() => {});
            }
            return resp;
          });
        })
      )
    );
    return;
  }

  // 2. Navigation requests: Cache-first with offline index.html fallback + background revalidate
  if (req.mode === "navigate") {
    event.respondWith(
      caches.open(SHELL_CACHE).then((cache) =>
        cache.match("./index.html").then((cached) => {
          const netFetch = fetch(req)
            .then((resp) => {
              if (resp && resp.ok) cache.put("./index.html", resp.clone()).catch(() => {});
              return resp;
            })
            .catch(() => cached);
          return cached || netFetch;
        })
      )
    );
    return;
  }

  // 3. App shell & JSON datasets: Cache-first with background revalidation (fast offline boot)
  event.respondWith(
    caches.open(SHELL_CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: false }).then((cached) => {
        if (cached) {
          // Background refresh for meta.json so version bumps propagate
          if (url.pathname.endsWith("/data/meta.json")) {
            fetch(req).then((resp) => {
              if (resp && resp.ok) cache.put(req, resp.clone()).catch(() => {});
            }).catch(() => {});
          }
          return cached;
        }
        return fetch(req).then((resp) => {
          if (resp && resp.ok) {
            cache.put(req, resp.clone()).catch(() => {});
          }
          return resp;
        });
      })
    )
  );
});
