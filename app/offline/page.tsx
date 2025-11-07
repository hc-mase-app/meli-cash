"use client"

import { WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function OfflinePage() {
  return (
    <div className="container flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-center px-4">
      <div className="space-y-6 max-w-md">
        <div className="flex justify-center">
          <div className="p-6 rounded-full bg-muted">
            <WifiOff className="h-16 w-16 text-muted-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Tidak Ada Koneksi</h1>
          <p className="text-muted-foreground">
            Sepertinya Anda sedang offline. Beberapa fitur mungkin tidak tersedia sampai koneksi kembali.
          </p>
        </div>

        <div className="space-y-3">
          <Button onClick={() => window.location.reload()} className="w-full">
            Coba Lagi
          </Button>
          <Link href="/dashboard">
            <Button variant="outline" className="w-full bg-transparent">
              Kembali ke Dashboard
            </Button>
          </Link>
        </div>

        <div className="pt-4 text-sm text-muted-foreground">
          <p>Data yang sudah di-cache masih bisa diakses secara offline.</p>
        </div>
      </div>
    </div>
  )
}
