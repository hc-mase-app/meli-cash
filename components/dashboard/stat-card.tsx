"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StatCardProps = {
  title: string
  value: string
  description?: string
  icon: LucideIcon
  trend?: "up" | "down" | "neutral"
  className?: string
  onClick?: () => void
}

export function StatCard({ title, value, description, icon: Icon, trend, className, onClick }: StatCardProps) {
  return (
    <Card
      className={cn(
        "overflow-hidden transition-all",
        onClick && "cursor-pointer hover:shadow-md hover:scale-[1.02]",
        !onClick && "hover:shadow-md",
        className,
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pt-1 pb-3">
        <div className="text-2xl font-bold truncate">{value}</div>
        {description && (
          <p
            className={cn("text-[10px] text-muted-foreground mt-0.5", {
              "text-emerald-600 dark:text-emerald-400": trend === "up",
              "text-red-600 dark:text-red-400": trend === "down",
            })}
          >
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
