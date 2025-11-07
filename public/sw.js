// Service Worker untuk Meli Cash PWA
const CACHE_NAME = "meli-cash-v1"
const urlsToCache = [
  "/",
  "/dashboard",
  "/transactions",
  "/accounts",
  "/report",
  "/settings",
  "/offline",
  "/icon-192.jpg",
  "/icon-512.jpg",
  "/manifest.json",
]

// Install - cache assets
self.addEventListener("install", (event) => {
  console.log("[SW] Installing...")
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[SW] Caching app shell")
        return cache.addAll(urlsToCache.map((url) => new Request(url, { cache: "reload" })))
      })
      .catch((err) => console.error("[SW] Cache failed:", err)),
  )
  self.skipWaiting()
})

// Activate - clean old caches
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating...")
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("[SW] Removing old cache:", cacheName)
            return caches.delete(cacheName)
          }
        }),
      )
    }),
  )
  return self.clients.claim()
})

// Fetch - network first for API, cache first for assets
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip cross-origin and non-GET requests
  if (url.origin !== location.origin || request.method !== "GET") {
    return
  }

  // API requests - network first
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => response)
        .catch(() => {
          return new Response(JSON.stringify({ error: "Offline", message: "Tidak ada koneksi internet" }), {
            headers: { "Content-Type": "application/json" },
            status: 503,
          })
        }),
    )
    return
  }

  // Static assets - cache first
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      return (
        cachedResponse ||
        fetch(request).then((response) => {
          // Cache successful responses
          if (response && response.status === 200) {
            const responseToCache = response.clone()
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache)
            })
          }
          return response
        })
      )
    }),
  )
})

// Background Sync
self.addEventListener("sync", (event) => {
  console.log("[SW] Background sync:", event.tag)

  if (event.tag === "sync-transactions") {
    event.waitUntil(syncTransactions())
  }
})

// Push Notifications
self.addEventListener("push", (event) => {
  const options = {
    body: event.data ? event.data.text() : "Notifikasi baru dari Meli Cash",
    icon: "/icon-192.jpg",
    badge: "/icon-192.jpg",
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
    },
  }

  event.waitUntil(self.registration.showNotification("Meli Cash", options))
})

// Notification Click
self.addEventListener("notificationclick", (event) => {
  event.notification.close()

  event.waitUntil(clients.openWindow("/"))
})

// Helper function for syncing transactions
async function syncTransactions() {
  try {
    // Implement your sync logic here
    console.log("[SW] Syncing transactions...")
  } catch (error) {
    console.error("[SW] Sync failed:", error)
  }
}
