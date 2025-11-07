"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { CategorySummary } from "@/lib/db"

const COLORS: Record<string, string> = {
  emerald: "hsl(var(--chart-3))",
  blue: "hsl(var(--chart-2))",
  purple: "hsl(var(--chart-4))",
  green: "hsl(var(--chart-3))",
  orange: "hsl(var(--chart-5))",
  red: "hsl(var(--chart-1))",
  pink: "hsl(var(--chart-4))",
  indigo: "hsl(var(--chart-2))",
  yellow: "hsl(var(--chart-5))",
  rose: "hsl(var(--chart-1))",
  cyan: "hsl(var(--chart-2))",
  gray: "hsl(var(--muted-foreground))",
}

type CategoryChartProps = {
  data: CategorySummary[]
  title: string
  description?: string
}

export function CategoryChart({ data, title, description }: CategoryChartProps) {
  const chartData = data.map((item) => ({
    name: item.category_name,
    value: item.total,
    color: COLORS[item.category_color] || COLORS.gray,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) =>
                    new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(value)
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {data.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[item.category_color] || COLORS.gray }}
                    />
                    <span>{item.category_name}</span>
                  </div>
                  <span className="font-medium">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Tidak ada data untuk periode ini
          </div>
        )}
      </CardContent>
    </Card>
  )
}
