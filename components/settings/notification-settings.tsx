"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { requestNotificationPermission } from "@/lib/pwa-utils"

export function NotificationSettings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const { addToast } = useToast()

  async function handleToggleNotifications(enabled: boolean) {
    if (enabled) {
      const permission = await requestNotificationPermission()

      if (permission === "granted") {
        setNotificationsEnabled(true)
        addToast({
          title: "Berhasil!",
          description: "Notifikasi telah diaktifkan",
          variant: "success",
        })
      } else if (permission === "denied") {
        addToast({
          title: "Ditolak",
          description: "Izin notifikasi ditolak. Ubah pengaturan browser Anda.",
          variant: "destructive",
        })
      } else {
        addToast({
          title: "Info",
          description: "Browser tidak mendukung notifikasi",
          variant: "default",
        })
      }
    } else {
      setNotificationsEnabled(false)
      addToast({
        title: "Info",
        description: "Notifikasi telah dinonaktifkan",
        variant: "default",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifikasi</CardTitle>
        <CardDescription>Atur preferensi notifikasi aplikasi</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="notifications" className="text-base">
              Aktifkan Notifikasi
            </Label>
            <p className="text-sm text-muted-foreground">Terima pengingat dan update tentang transaksi Anda</p>
          </div>
          <Switch id="notifications" checked={notificationsEnabled} onCheckedChange={handleToggleNotifications} />
        </div>

        {notificationsEnabled && (
          <Button variant="outline" className="w-full gap-2 bg-transparent">
            <Bell className="h-4 w-4" />
            Test Notifikasi
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
