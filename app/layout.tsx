import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { ToastProvider } from "@/components/ui/toast"
import { Navigation } from "@/components/navigation"
import { InstallPrompt } from "@/components/pwa/install-prompt"
import { OfflineIndicator } from "@/components/pwa/offline-indicator"
import Script from "next/script"

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Meli Cash - Kelola Keuangan Pribadi Anda",
  description: "Aplikasi PWA untuk mencatat dan memantau pemasukan, pengeluaran, serta laporan keuangan pribadi",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Meli Cash",
  },
  applicationName: "Meli Cash",
  formatDetection: {
    telephone: false,
  },
  generator: "v0.app",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0ea5e9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon-192.jpg" />
        <link rel="apple-touch-icon" href="/icon-192.jpg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Meli Cash" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        <ThemeProvider defaultTheme="light" storageKey="cashflow-theme">
          <ToastProvider>
            <OfflineIndicator />
            <Navigation />
            <main className="pb-16 md:pb-0">{children}</main>
            <InstallPrompt />
          </ToastProvider>
        </ThemeProvider>
        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                  .then(reg => {
                    console.log('[PWA] Service Worker registered:', reg.scope);
                    reg.addEventListener('updatefound', () => {
                      console.log('[PWA] Update found');
                    });
                  })
                  .catch(err => console.error('[PWA] Service Worker registration failed:', err));
              });
            } else {
              console.log('[PWA] Service Worker not supported');
            }
          `}
        </Script>
      </body>
    </html>
  )
}
