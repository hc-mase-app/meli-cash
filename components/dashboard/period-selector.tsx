"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Period = "day" | "week" | "month" | "year"

type PeriodSelectorProps = {
  selected: Period
  onSelect: (period: Period) => void
}

export function PeriodSelector({ selected, onSelect }: PeriodSelectorProps) {
  const periods: { value: Period; label: string }[] = [
    { value: "day", label: "Hari Ini" },
    { value: "week", label: "Minggu Ini" },
    { value: "month", label: "Bulan Ini" },
    { value: "year", label: "Tahun Ini" },
  ]

  return (
    <div className="flex gap-2 flex-wrap">
      {periods.map((period) => (
        <Button
          key={period.value}
          variant={selected === period.value ? "default" : "outline"}
          size="sm"
          onClick={() => onSelect(period.value)}
          className={cn("transition-all", selected === period.value && "shadow-md")}
        >
          {period.label}
        </Button>
      ))}
    </div>
  )
}
