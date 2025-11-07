"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatCurrency } from "@/lib/currency"
import { formatDate } from "@/lib/date-utils"
import { Loader2 } from "lucide-react"

type Transaction = {
  id: number
  amount: number
  type: string
  description: string | null
  date: string
  category_name: string | null
  account_name: string | null
}

type CategoryDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categoryName: string
  categoryType: string
  startDate: string
  endDate: string
}

export function CategoryDetailSheet({
  open,
  onOpenChange,
  categoryName,
  categoryType,
  startDate,
  endDate,
}: CategoryDetailSheetProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && categoryName) {
      fetchCategoryTransactions()
    }
  }, [open, categoryName, startDate, endDate])

  async function fetchCategoryTransactions() {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        type: categoryType,
        category: categoryName,
        startDate,
        endDate,
      })

      const response = await fetch(`/api/transactions?${params}`)

      if (!response.ok) throw new Error("Failed to fetch transactions")

      const data = await response.json()

      // API returns {transactions: [...], pagination: {...}} not array directly
      const transactionsList = data.transactions || []
      setTransactions(Array.isArray(transactionsList) ? transactionsList : [])
    } catch (error) {
      console.error("Error fetching category transactions:", error)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const total = transactions.reduce((sum, t) => sum + Number(t.amount), 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className={categoryType === "income" ? "text-emerald-600" : "text-red-600"}>
            Detail {categoryType === "income" ? "Pemasukan" : "Pengeluaran"}
          </SheetTitle>
          <SheetDescription>
            Kategori: <span className="font-semibold">{categoryName}</span>
            <br />
            Periode: {formatDate(startDate)} - {formatDate(endDate)}
            <br />
            Total: <span className="font-semibold">{formatCurrency(total)}</span>
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : transactions.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead>Akun</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium text-sm">{formatDate(transaction.date)}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{transaction.description || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{transaction.account_name || "-"}</TableCell>
                      <TableCell
                        className={`text-right font-semibold ${
                          categoryType === "income" ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {formatCurrency(Number(transaction.amount))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">Tidak ada transaksi untuk kategori ini</div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
