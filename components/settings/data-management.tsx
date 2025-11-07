"use client"

import { useState } from "react"
import { Download, Upload, Trash2, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/components/ui/toast"

export function DataManagement() {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const { addToast } = useToast()

  async function handleBackup() {
    try {
      const res = await fetch("/api/backup")
      const data = await res.json()

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `cashflow-backup-${new Date().toISOString().split("T")[0]}.json`
      link.click()

      addToast({
        title: "Berhasil!",
        description: "Backup data berhasil didownload",
        variant: "success",
      })
    } catch (error) {
      addToast({
        title: "Error",
        description: "Gagal membuat backup",
        variant: "destructive",
      })
    }
  }

  function handleRestore() {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"

    input.onchange = async (e: any) => {
      const file = e.target.files[0]
      if (!file) return

      try {
        const text = await file.text()
        const backup = JSON.parse(text)

        // Validate backup structure
        if (!backup.data || !backup.data.transactions) {
          throw new Error("Invalid backup file")
        }

        addToast({
          title: "Info",
          description: "Fitur restore sedang dalam pengembangan",
          variant: "default",
        })
      } catch (error) {
        addToast({
          title: "Error",
          description: "File backup tidak valid",
          variant: "destructive",
        })
      }
    }

    input.click()
  }

  async function handleDeleteAllData() {
    addToast({
      title: "Info",
      description: "Fitur hapus semua data sedang dalam pengembangan",
      variant: "default",
    })
    setShowDeleteDialog(false)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Manajemen Data</CardTitle>
          <CardDescription>Backup, restore, atau hapus semua data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button onClick={handleBackup} variant="outline" className="w-full justify-start gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Backup Data
          </Button>

          <Button onClick={handleRestore} variant="outline" className="w-full justify-start gap-2 bg-transparent">
            <Upload className="h-4 w-4" />
            Restore Data
          </Button>

          <Button
            onClick={() => setShowDeleteDialog(true)}
            variant="destructive"
            className="w-full justify-start gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Hapus Semua Data
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Hapus Semua Data?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Semua transaksi, kategori, dan pengaturan akan dihapus secara
              permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAllData} className="bg-destructive hover:bg-destructive/90">
              Ya, Hapus Semua
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
