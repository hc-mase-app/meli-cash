// Service Worker untuk Meli Cash PWA
const CACHE_NAME = "meli-cash-v1"
const STATIC_CACHE = "meli-cash-static-v1"
const DYNAMIC_CACHE = "meli-cash-dynamic-v1"

// File yang akan di-cache saat install
const STATIC_ASSETS = [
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

// Install Event - Cache static assets
self.addEventListener("install", (event) => {
  console.log("[SW] Installing Service Worker...")

  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => {
        console.log("[SW] Caching static assets")
        return cache.addAll(STATIC_ASSETS.map((url) => new Request(url, { cache: "no-cache" })))
      })
      .catch((err) => {
        console.log("[SW] Cache failed:", err)
      }),
  )

  self.skipWaiting()
})

// Activate Event - Clean up old caches
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating Service Worker...")

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log("[SW] Deleting old cache:", cacheName)
            return caches.delete(cacheName)
          }
        }),
      )
    }),
  )

  return self.clients.claim()
})

// Fetch Event - Network first, fallback to cache
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return
  }

  // API requests - Network first
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone and cache successful responses
          if (response.ok) {
            const responseClone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          // Return cached data if available
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse
            }
            // Return offline response for API calls
            return new Response(
              JSON.stringify({
                error: "Offline",
                message: "Tidak ada koneksi internet",
              }),
              {
                headers: { "Content-Type": "application/json" },
                status: 503,
              },
            )
          })
        }),
    )
    return
  }

  // Static assets & pages - Cache first, fallback to network
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version and update cache in background
        fetch(request)
          .then((response) => {
            if (response.ok) {
              caches.open(DYNAMIC_CACHE).then((cache) => {
                cache.put(request, response)
              })
            }
          })
          .catch(() => {})

        return cachedResponse
      }

      // Not in cache, fetch from network
      return fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response.ok && request.method === "GET") {
            const responseClone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          // If both cache and network fail, show offline page
          return caches.match("/offline").then((offlineResponse) => {
            return (
              offlineResponse ||
              new Response("<h1>Offline</h1><p>Tidak ada koneksi internet</p>", {
                headers: { "Content-Type": "text/html" },
              })
            )
          })
        })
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
