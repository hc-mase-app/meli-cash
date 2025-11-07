"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Plus, Edit2, Trash2, Wallet } from "lucide-react"
import * as LucideIcons from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from "@/lib/currency"
import { useToast } from "@/hooks/use-toast"
import type { Account } from "@/lib/db"

const accountTypes = [
  { value: "cash", label: "Cash (Tunai)", icon: "Wallet" },
  { value: "bank", label: "Bank", icon: "Building2" },
  { value: "ewallet", label: "E-Wallet", icon: "Smartphone" },
  { value: "investment", label: "Investasi", icon: "TrendingUp" },
  { value: "other", label: "Lainnya", icon: "CreditCard" },
]

const iconOptions = [
  "Wallet",
  "Building2",
  "Smartphone",
  "CreditCard",
  "Banknote",
  "Landmark",
  "PiggyBank",
  "TrendingUp",
  "CircleDollarSign",
  "BadgeDollarSign",
]

const colorOptions = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
]

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    type: "cash",
    icon: "Wallet",
    color: "#10b981",
    notes: "",
  })

  useEffect(() => {
    fetchAccounts()
  }, [])

  async function fetchAccounts() {
    try {
      const res = await fetch("/api/accounts")
      if (res.ok) {
        const data = await res.json()
        setAccounts(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error("Error fetching accounts:", error)
      toast({
        title: "Error",
        description: "Gagal memuat data akun",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  function openCreateDialog() {
    setEditingAccount(null)
    setFormData({
      name: "",
      type: "cash",
      icon: "Wallet",
      color: "#10b981",
      notes: "",
    })
    setDialogOpen(true)
  }

  function openEditDialog(account: Account) {
    setEditingAccount(account)
    setFormData({
      name: account.name,
      type: account.type,
      icon: account.icon || "Wallet",
      color: account.color || "#10b981",
      notes: account.notes || "",
    })
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    try {
      const url = editingAccount ? `/api/accounts/${editingAccount.id}` : "/api/accounts"
      const method = editingAccount ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast({
          title: "Berhasil",
          description: editingAccount ? "Akun berhasil diperbarui" : "Akun berhasil ditambahkan",
        })
        setDialogOpen(false)
        fetchAccounts()
      } else {
        throw new Error("Failed to save account")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan akun",
        variant: "destructive",
      })
    }
  }

  async function handleDelete() {
    if (!accountToDelete) return

    try {
      const res = await fetch(`/api/accounts/${accountToDelete.id}`, {
        method: "DELETE",
      })

      if (res.ok) {
        toast({
          title: "Berhasil",
          description: "Akun berhasil dihapus",
        })
        setDeleteDialogOpen(false)
        fetchAccounts()
      } else {
        throw new Error("Failed to delete account")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menghapus akun",
        variant: "destructive",
      })
    }
  }

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName]
    return Icon || Wallet
  }

  const totalBalance = accounts.filter((acc) => acc.is_active).reduce((sum, acc) => sum + Number(acc.balance || 0), 0)

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Kelola Akun</h1>
          <p className="text-muted-foreground">Atur berbagai akun keuangan Anda</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Tambah Akun
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Saldo</CardTitle>
          <CardDescription>Jumlah saldo di semua akun aktif</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map((account) => {
          const Icon = getIcon(account.icon || "Wallet")
          return (
            <Card key={account.id} className={!account.is_active ? "opacity-60" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: `${account.color}20` }}>
                      <Icon className="h-5 w-5" style={{ color: account.color || "#3b82f6" }} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{account.name}</CardTitle>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {accountTypes.find((t) => t.value === account.type)?.label || account.type}
                      </Badge>
                    </div>
                  </div>
                  {!account.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Saldo</p>
                  <p className="text-2xl font-bold">{formatCurrency(account.balance)}</p>
                </div>
                {account.notes && <p className="text-sm text-muted-foreground line-clamp-2">{account.notes}</p>}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(account)} className="flex-1">
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAccountToDelete(account)
                      setDeleteDialogOpen(true)
                    }}
                    className="flex-1"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Hapus
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAccount ? "Edit Akun" : "Tambah Akun Baru"}</DialogTitle>
            <DialogDescription>
              {editingAccount ? "Perbarui informasi akun" : "Buat akun baru untuk mengelola keuangan Anda"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Akun</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Misal: BCA Tabungan"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipe Akun</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {accountTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="icon">Icon</Label>
                <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map((icon) => {
                      const Icon = getIcon(icon)
                      return (
                        <SelectItem key={icon} value={icon}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <span>{icon}</span>
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Warna</Label>
                <Select value={formData.color} onValueChange={(value) => setFormData({ ...formData, color: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {colorOptions.map((color) => (
                      <SelectItem key={color} value={color}>
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 rounded" style={{ backgroundColor: color }}></div>
                          <span>{color}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Catatan tambahan (opsional)"
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit">{editingAccount ? "Simpan" : "Tambah"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Akun</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus akun "{accountToDelete?.name}"? Akun akan dinonaktifkan dan transaksi
              terkait akan tetap ada.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
