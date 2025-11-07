"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowDownRight, ArrowUpRight, DollarSign, TrendingUp } from "lucide-react"
import { StatCard } from "@/components/dashboard/stat-card"
import { CategoryChart } from "@/components/dashboard/category-chart"
import { TrendChart } from "@/components/dashboard/trend-chart"
import { PeriodSelector } from "@/components/dashboard/period-selector"
import { AccountBalances } from "@/components/dashboard/account-balances"
import { DashboardSkeleton } from "@/components/loading-skeleton"
import { TransactionDetailSheet } from "@/components/dashboard/transaction-detail-sheet"
import { formatCurrency } from "@/lib/currency"
import type { DashboardStats, CategorySummary } from "@/lib/db"

type Period = "day" | "week" | "month" | "year"

export default function DashboardPage() {
  const router = useRouter()
  const [period, setPeriod] = useState<Period>("month")
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [categoryData, setCategoryData] = useState<CategorySummary[]>([])
  const [trendData, setTrendData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [detailSheet, setDetailSheet] = useState<{
    open: boolean
    type: "income" | "expense"
  }>({
    open: false,
    type: "income",
  })

  useEffect(() => {
    fetchDashboardData()
  }, [period])

  async function fetchDashboardData() {
    setLoading(true)
    try {
      const [statsRes, categoryRes, trendsRes] = await Promise.all([
        fetch(`/api/dashboard/stats?period=${period}`),
        fetch(`/api/dashboard/category-summary?type=expense&period=${period}`),
        fetch(`/api/dashboard/trends?period=${period}`),
      ])

      const statsData = await statsRes.json()
      const categoryDataResult = await categoryRes.json()
      const trendsData = await trendsRes.json()

      setStats(statsData)
      setCategoryData(Array.isArray(categoryDataResult) ? categoryDataResult : [])
      setTrendData(Array.isArray(trendsData) ? trendsData : [])
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      setStats({
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        transactionCount: 0,
        accountBalances: [],
      })
      setCategoryData([])
      setTrendData([])
    } finally {
      setLoading(false)
    }
  }

  function handleIncomeClick() {
    setDetailSheet({ open: true, type: "income" })
  }

  function handleExpenseClick() {
    setDetailSheet({ open: true, type: "expense" })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        <DashboardSkeleton />
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Ringkasan keuangan Anda</p>
        </div>
        <PeriodSelector selected={period} onSelect={setPeriod} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-3">
        <StatCard
          title="Pemasukan"
          value={formatCurrency(stats?.totalIncome || 0)}
          icon={ArrowUpRight}
          trend="up"
          className="border-l-4 border-l-emerald-500"
          onClick={handleIncomeClick}
        />
        <StatCard
          title="Pengeluaran"
          value={formatCurrency(stats?.totalExpense || 0)}
          icon={ArrowDownRight}
          trend="down"
          className="border-l-4 border-l-red-500"
          onClick={handleExpenseClick}
        />
        <StatCard
          title="Saldo"
          value={formatCurrency(stats?.balance || 0)}
          icon={DollarSign}
          trend={stats && stats.balance > 0 ? "up" : stats && stats.balance < 0 ? "down" : "neutral"}
          className="border-l-4 border-l-primary"
        />
        <StatCard
          title="Transaksi"
          value={(stats?.transactionCount ?? 0).toString()}
          description={`${period === "day" ? "Hari ini" : period === "week" ? "Minggu ini" : period === "month" ? "Bulan ini" : "Tahun ini"}`}
          icon={TrendingUp}
          className="border-l-4 border-l-accent"
        />
      </div>

      {stats?.accountBalances && stats.accountBalances.length > 0 && (
        <AccountBalances accounts={stats.accountBalances} />
      )}

      <div className="grid gap-3 md:gap-4 md:grid-cols-2">
        <TrendChart data={trendData} title="Tren Keuangan" description="Pemasukan vs Pengeluaran" />
        <CategoryChart data={categoryData} title="Kategori Pengeluaran" description="Distribusi per kategori" />
      </div>

      <TransactionDetailSheet
        open={detailSheet.open}
        onOpenChange={(open) => setDetailSheet((prev) => ({ ...prev, open }))}
        transactionType={detailSheet.type}
        period={period}
      />
    </div>
  )
}
