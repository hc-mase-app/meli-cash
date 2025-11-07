export function registerServiceWorker() {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("[PWA] Service Worker registered:", registration)
        })
        .catch((error) => {
          console.log("[PWA] Service Worker registration failed:", error)
        })
    })
  }
}

export function checkInstallable() {
  if (typeof window === "undefined") return false

  return new Promise((resolve) => {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault()
      resolve(true)
    })

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      resolve(false)
    }
  })
}

export async function requestNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported"
  }

  if (Notification.permission === "granted") {
    return "granted"
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission()
    return permission
  }

  return Notification.permission
}

export function showNotification(title: string, options?: NotificationOptions) {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return
  }

  if (Notification.permission === "granted") {
    navigator.serviceWorker.ready.then((registration) => {
      registration.showNotification(title, {
        icon: "/icon-192.jpg",
        badge: "/icon-192.jpg",
        ...options,
      })
    })
  }
}
