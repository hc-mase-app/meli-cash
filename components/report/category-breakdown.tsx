"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/currency"
import { CategoryDetailSheet } from "./category-detail-sheet"
import { ChevronRight } from "lucide-react"

type CategoryBreakdownItem = {
  category_name: string
  category_type: string
  category_color: string
  total: number
}

type CategoryBreakdownProps = {
  data: CategoryBreakdownItem[]
  startDate?: string
  endDate?: string
}

const COLORS: Record<string, string> = {
  emerald: "bg-emerald-500",
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  green: "bg-green-500",
  orange: "bg-orange-500",
  red: "bg-red-500",
  pink: "bg-pink-500",
  indigo: "bg-indigo-500",
  yellow: "bg-yellow-500",
  rose: "bg-rose-500",
  cyan: "bg-cyan-500",
  gray: "bg-gray-500",
}

export function CategoryBreakdown({ data, startDate = "", endDate = "" }: CategoryBreakdownProps) {
  const [selectedCategory, setSelectedCategory] = useState<{
    name: string
    type: string
  } | null>(null)

  const income = data.filter((item) => item.category_type === "income")
  const expense = data.filter((item) => item.category_type === "expense")

  const totalIncome = income.reduce((sum, item) => sum + item.total, 0)
  const totalExpense = expense.reduce((sum, item) => sum + item.total, 0)

  function handleCategoryClick(categoryName: string, categoryType: string) {
    setSelectedCategory({ name: categoryName, type: categoryType })
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-emerald-600">Pemasukan per Kategori</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {income.length > 0 ? (
              income.map((item, index) => {
                const percentage = totalIncome > 0 ? (item.total / totalIncome) * 100 : 0
                return (
                  <button
                    key={index}
                    onClick={() => handleCategoryClick(item.category_name, "income")}
                    className="w-full space-y-1 text-left hover:bg-muted/50 p-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${COLORS[item.category_color] || COLORS.gray}`} />
                        <span className="font-medium">{item.category_name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-semibold">{formatCurrency(item.total)}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${percentage}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-12 text-right">{percentage.toFixed(1)}%</span>
                    </div>
                  </button>
                )
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Tidak ada data pemasukan</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Pengeluaran per Kategori</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {expense.length > 0 ? (
              expense.map((item, index) => {
                const percentage = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0
                return (
                  <button
                    key={index}
                    onClick={() => handleCategoryClick(item.category_name, "expense")}
                    className="w-full space-y-1 text-left hover:bg-muted/50 p-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${COLORS[item.category_color] || COLORS.gray}`} />
                        <span className="font-medium">{item.category_name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-semibold">{formatCurrency(item.total)}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 transition-all" style={{ width: `${percentage}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-12 text-right">{percentage.toFixed(1)}%</span>
                    </div>
                  </button>
                )
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Tidak ada data pengeluaran</p>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedCategory && (
        <CategoryDetailSheet
          open={!!selectedCategory}
          onOpenChange={(open) => !open && setSelectedCategory(null)}
          categoryName={selectedCategory.name}
          categoryType={selectedCategory.type}
          startDate={startDate}
          endDate={endDate}
        />
      )}
    </>
  )
}
