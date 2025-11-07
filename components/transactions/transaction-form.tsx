"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"
import type { Category, Transaction, Account } from "@/lib/db"

type TransactionFormData = {
  amount: number
  type: "income" | "expense" | "transfer"
  category_id: number | null
  account_id: number | null
  to_account_id: number | null
  description: string
  date: string
}

type TransactionFormProps = {
  transaction?: Transaction
  onSuccess: () => void
  onCancel: () => void
}

export function TransactionForm({ transaction, onSuccess, onCancel }: TransactionFormProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TransactionFormData>({
    defaultValues: {
      amount: transaction?.amount || undefined,
      type: transaction?.type || "expense",
      category_id: transaction?.category_id || null,
      account_id: transaction?.account_id || null,
      to_account_id: transaction?.to_account_id || null,
      description: transaction?.description || "",
      date: transaction?.date || new Date().toISOString().split("T")[0],
    },
  })

  const watchType = watch("type")

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    if (watchType !== "transfer") {
      fetchCategories(watchType as "income" | "expense")
    }
  }, [watchType])

  async function fetchAccounts() {
    try {
      const res = await fetch("/api/accounts")
      const data = await res.json()
      setAccounts(data.accounts || [])
    } catch (error) {
      console.error("[v0] Error fetching accounts:", error)
    }
  }

  async function fetchCategories(type: "income" | "expense") {
    try {
      const res = await fetch(`/api/categories?type=${type}`)
      const data = await res.json()
      setCategories(data)
    } catch (error) {
      console.error("[v0] Error fetching categories:", error)
    }
  }

  async function onSubmit(data: TransactionFormData) {
    setLoading(true)
    try {
      const url = transaction ? `/api/transactions/${transaction.id}` : "/api/transactions"
      const method = transaction ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!res.ok) throw new Error("Failed to save transaction")

      addToast({
        title: "Berhasil!",
        description: `Transaksi ${transaction ? "diperbarui" : "ditambahkan"} successfully`,
        variant: "success",
      })

      onSuccess()
    } catch (error) {
      addToast({
        title: "Error",
        description: "Gagal menyimpan transaksi",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="type">Tipe Transaksi</Label>
        <Select
          value={watchType}
          onValueChange={(value: "income" | "expense" | "transfer") => {
            setValue("type", value)
            setValue("category_id", null)
            setValue("to_account_id", null)
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="income">Pemasukan</SelectItem>
            <SelectItem value="expense">Pengeluaran</SelectItem>
            <SelectItem value="transfer">Transfer Antar Akun</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Jumlah (Rp)</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          {...register("amount", { required: "Jumlah harus diisi", min: 0.01 })}
          className="text-lg"
          placeholder="0"
        />
        {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="account_id">{watchType === "transfer" ? "Dari Akun" : "Akun"}</Label>
        <Select
          value={watch("account_id")?.toString() || ""}
          onValueChange={(value) => setValue("account_id", Number.parseInt(value))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih akun" />
          </SelectTrigger>
          <SelectContent>
            {accounts.map((account) => (
              <SelectItem key={account.id} value={account.id.toString()}>
                {account.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.account_id && <p className="text-sm text-destructive">Akun harus dipilih</p>}
      </div>

      {watchType === "transfer" && (
        <div className="space-y-2">
          <Label htmlFor="to_account_id">Ke Akun</Label>
          <Select
            value={watch("to_account_id")?.toString() || ""}
            onValueChange={(value) => setValue("to_account_id", Number.parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih akun tujuan" />
            </SelectTrigger>
            <SelectContent>
              {accounts
                .filter((acc) => acc.id !== watch("account_id"))
                .map((account) => (
                  <SelectItem key={account.id} value={account.id.toString()}>
                    {account.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {errors.to_account_id && <p className="text-sm text-destructive">Akun tujuan harus dipilih</p>}
        </div>
      )}

      {watchType !== "transfer" && (
        <div className="space-y-2">
          <Label htmlFor="category_id">Kategori</Label>
          <Select
            value={watch("category_id")?.toString() || ""}
            onValueChange={(value) => setValue("category_id", Number.parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id.toString()}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="date">Tanggal</Label>
        <Input id="date" type="date" {...register("date", { required: "Tanggal harus diisi" })} />
        {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi (Opsional)</Label>
        <Textarea id="description" {...register("description")} placeholder="Catatan tambahan..." rows={3} />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? "Menyimpan..." : transaction ? "Perbarui" : "Simpan"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  )
}
