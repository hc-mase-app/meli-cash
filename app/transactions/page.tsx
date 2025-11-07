"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TransactionItem } from "@/components/transactions/transaction-item"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionFilters } from "@/components/transactions/transaction-filters"
import { TransactionsSkeleton } from "@/components/loading-skeleton"
import { useToast } from "@/components/ui/toast"
import type { Transaction } from "@/lib/db"

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [search, setSearch] = useState("")
  const [type, setType] = useState("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { addToast } = useToast()

  useEffect(() => {
    fetchTransactions()
  }, [search, type, startDate, endDate, page])

  async function fetchTransactions() {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })

      if (search) params.append("search", search)
      if (type !== "all") params.append("type", type)
      if (startDate) params.append("startDate", startDate)
      if (endDate) params.append("endDate", endDate)

      const res = await fetch(`/api/transactions?${params}`)

      console.log("[v0] Response status:", res.status)

      const data = await res.json()
      console.log("[v0] Response data:", data)
      console.log("[v0] data.transactions type:", typeof data?.transactions)
      console.log("[v0] data.transactions isArray:", Array.isArray(data?.transactions))

      const transactionsArray = Array.isArray(data?.transactions) ? data.transactions : []
      setTransactions(transactionsArray)
      setTotalPages(data?.pagination?.totalPages || 1)

      console.log("[v0] Set transactions:", transactionsArray.length)
    } catch (error) {
      console.error("[v0] Error fetching transactions:", error)
      setTransactions([])
      setTotalPages(1)

      addToast({
        title: "Error",
        description: "Gagal memuat transaksi",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(transaction: Transaction) {
    setEditingTransaction(transaction)
    setShowDialog(true)
  }

  async function handleDelete(id: number) {
    if (!confirm("Yakin ingin menghapus transaksi ini?")) return

    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete")

      addToast({
        title: "Berhasil!",
        description: "Transaksi berhasil dihapus",
        variant: "success",
      })

      fetchTransactions()
    } catch (error) {
      addToast({
        title: "Error",
        description: "Gagal menghapus transaksi",
        variant: "destructive",
      })
    }
  }

  function handleSuccess() {
    setShowDialog(false)
    setEditingTransaction(null)
    fetchTransactions()
  }

  function handleReset() {
    setSearch("")
    setType("all")
    setStartDate("")
    setEndDate("")
    setPage(1)
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transaksi</h1>
          <p className="text-muted-foreground">Kelola semua transaksi keuangan Anda</p>
        </div>
        <Button
          onClick={() => {
            setEditingTransaction(null)
            setShowDialog(true)
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Tambah Transaksi
        </Button>
      </div>

      <TransactionFilters
        search={search}
        type={type}
        startDate={startDate}
        endDate={endDate}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onReset={handleReset}
      />

      {loading ? (
        <TransactionsSkeleton />
      ) : (
        <>
          {!Array.isArray(transactions) || transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Tidak ada transaksi ditemukan</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    transaction={transaction}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                    Sebelumnya
                  </Button>
                  <div className="flex items-center gap-2 px-4">
                    <span className="text-sm text-muted-foreground">
                      Halaman {page} dari {totalPages}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Selanjutnya
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTransaction ? "Edit Transaksi" : "Tambah Transaksi"}</DialogTitle>
          </DialogHeader>
          <TransactionForm
            transaction={editingTransaction || undefined}
            onSuccess={handleSuccess}
            onCancel={() => setShowDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
