export function formatDate(date: string | Date, format = "DD/MM/YYYY"): string {
  const d = typeof date === "string" ? new Date(date) : date

  const day = String(d.getDate()).padStart(2, "0")
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const year = d.getFullYear()

  if (format === "DD/MM/YYYY") {
    return `${day}/${month}/${year}`
  } else if (format === "MM/DD/YYYY") {
    return `${month}/${day}/${year}`
  } else if (format === "YYYY-MM-DD") {
    return `${year}-${month}-${day}`
  }

  return `${day}/${month}/${year}`
}

export function getStartOfPeriod(period: "day" | "week" | "month" | "year"): string {
  const now = new Date()
  let startDate: Date

  switch (period) {
    case "day":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      break
    case "week":
      const dayOfWeek = now.getDay()
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek)
      break
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      break
    case "year":
      startDate = new Date(now.getFullYear(), 0, 1)
      break
  }

  return startDate.toISOString().split("T")[0]
}

export function getEndOfPeriod(period: "day" | "week" | "month" | "year"): string {
  const now = new Date()
  let endDate: Date

  switch (period) {
    case "day":
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
      break
    case "week":
      const dayOfWeek = now.getDay()
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (6 - dayOfWeek), 23, 59, 59)
      break
    case "month":
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
      break
    case "year":
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59)
      break
  }

  return endDate.toISOString().split("T")[0]
}
