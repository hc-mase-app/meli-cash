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

type TransactionDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  transactionType: "income" | "expense"
  period: string
}

export function TransactionDetailSheet({ open, onOpenChange, transactionType, period }: TransactionDetailSheetProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      fetchTransactions()
    }
  }, [open, transactionType, period])

  const getDateRangeForPeriod = (period: string): { startDate: string; endDate: string } => {
    const today = new Date()
    const endDate = today.toISOString().split("T")[0]
    let startDate: string

    switch (period) {
      case "day":
        startDate = endDate
        break
      case "week":
        const weekStart = new Date(today)
        weekStart.setDate(today.getDate() - today.getDay())
        startDate = weekStart.toISOString().split("T")[0]
        break
      case "month":
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
        startDate = monthStart.toISOString().split("T")[0]
        break
      case "year":
        const yearStart = new Date(today.getFullYear(), 0, 1)
        startDate = yearStart.toISOString().split("T")[0]
        break
      default:
        startDate = endDate
    }

    return { startDate, endDate }
  }

  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const { startDate, endDate } = getDateRangeForPeriod(period)

      console.log("[v0] Fetching transactions with:", {
        type: transactionType,
        startDate,
        endDate,
        period,
      })

      const params = new URLSearchParams({
        type: transactionType,
        startDate,
        endDate,
        limit: "100",
      })

      const url = `/api/transactions?${params}`
      console.log("[v0] Request URL:", url)

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Transactions received:", data.transactions?.length || 0)
        setTransactions(data.transactions || [])
      } else {
        console.error("[v0] Response not OK:", response.status)
      }
    } catch (error) {
      console.error("[v0] Error fetching transactions:", error)
    } finally {
      setLoading(false)
    }
  }

  const title = transactionType === "income" ? "Pemasukan" : "Pengeluaran"
  const periodLabel =
    {
      day: "Hari Ini",
      week: "Minggu Ini",
      month: "Bulan Ini",
      year: "Tahun Ini",
    }[period] || period

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Detail {title}</SheetTitle>
          <SheetDescription>
            Semua transaksi {title.toLowerCase()} untuk periode {periodLabel}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length > 0 ? (
                    transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-medium">{formatDate(transaction.date)}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{transaction.category_name || "-"}</div>
                            {transaction.account_name && (
                              <div className="text-xs text-muted-foreground">{transaction.account_name}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px]">{transaction.description || "-"}</TableCell>
                        <TableCell
                          className={`text-right font-semibold ${
                            transaction.type === "income" ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : "-"} {formatCurrency(transaction.amount)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        Tidak ada transaksi {title.toLowerCase()} untuk periode ini
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
