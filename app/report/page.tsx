"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Download, FileSpreadsheet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReportSummary } from "@/components/report/report-summary"
import { CategoryBreakdown } from "@/components/report/category-breakdown"
import { TransactionTable } from "@/components/report/transaction-table"
import { useToast } from "@/components/ui/toast"
import { exportToCSV, exportToPDF } from "@/lib/export-utils"
import { formatDate } from "@/lib/date-utils"

type ReportData = {
  summary: {
    totalIncome: number
    totalExpense: number
    balance: number
    transactionCount: number
  }
  transactions: any[]
  categoryBreakdown: any[]
}

export default function ReportPage() {
  const searchParams = useSearchParams()

  const [startDate, setStartDate] = useState(
    searchParams.get("startDate") ||
      new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
  )
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || new Date().toISOString().split("T")[0])
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    if (searchParams.get("startDate") && searchParams.get("endDate")) {
      generateReport()
    }
  }, [])

  async function generateReport() {
    if (!startDate || !endDate) {
      addToast({
        title: "Error",
        description: "Pilih rentang tanggal terlebih dahulu",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/report?startDate=${startDate}&endDate=${endDate}`)

      if (!res.ok) throw new Error("Failed to generate report")

      const data = await res.json()
      setReportData(data)

      addToast({
        title: "Berhasil!",
        description: "Laporan berhasil dibuat",
        variant: "success",
      })
    } catch (error) {
      console.error("[v0] Error generating report:", error)
      addToast({
        title: "Error",
        description: "Gagal membuat laporan",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  function handleExportPDF() {
    if (!reportData) {
      addToast({
        title: "Error",
        description: "Generate laporan terlebih dahulu",
        variant: "destructive",
      })
      return
    }

    const filename = `Laporan_${formatDate(startDate, "YYYY-MM-DD")}_${formatDate(endDate, "YYYY-MM-DD")}`
    exportToPDF("report-content", filename)

    addToast({
      title: "Berhasil!",
      description: "Laporan PDF berhasil didownload",
      variant: "success",
    })
  }

  function handleExportExcel() {
    if (!reportData) {
      addToast({
        title: "Error",
        description: "Generate laporan terlebih dahulu",
        variant: "destructive",
      })
      return
    }

    const exportData = reportData.transactions.map((t) => ({
      Tanggal: formatDate(t.date),
      Kategori: t.category_name || "-",
      Deskripsi: t.description || "-",
      Tipe: t.type === "income" ? "Pemasukan" : "Pengeluaran",
      Jumlah: t.amount,
    }))

    const filename = `Laporan_${formatDate(startDate, "YYYY-MM-DD")}_${formatDate(endDate, "YYYY-MM-DD")}`
    exportToCSV(exportData, filename)

    addToast({
      title: "Berhasil!",
      description: "Laporan Excel berhasil didownload",
      variant: "success",
    })
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Laporan Keuangan</h1>
        <p className="text-muted-foreground">Generate dan export laporan keuangan Anda</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Periode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="start-date">Dari Tanggal</Label>
              <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Sampai Tanggal</Label>
              <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button onClick={generateReport} disabled={loading} className="w-full">
                {loading ? "Memproses..." : "Generate Laporan"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {reportData && (
        <>
          <div className="flex gap-2 justify-end">
            <Button onClick={handleExportPDF} variant="outline" className="gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button onClick={handleExportExcel} variant="outline" className="gap-2 bg-transparent">
              <FileSpreadsheet className="h-4 w-4" />
              Export Excel
            </Button>
          </div>

          <div id="report-content" className="space-y-6 bg-background p-6 rounded-lg">
            <div className="text-center pb-4 border-b">
              <h2 className="text-2xl font-bold">Laporan Keuangan</h2>
              <p className="text-muted-foreground mt-1">
                Periode: {formatDate(startDate)} - {formatDate(endDate)}
              </p>
            </div>

            <ReportSummary {...reportData.summary} />
            <CategoryBreakdown data={reportData.categoryBreakdown} startDate={startDate} endDate={endDate} />
            <TransactionTable transactions={reportData.transactions} />
          </div>
        </>
      )}
    </div>
  )
}
