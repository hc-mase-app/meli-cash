import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    if (!process.env.NEON_DATABASE_URL) {
      console.log("[v0] Database not configured, returning empty category summary")
      return NextResponse.json([])
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "expense"
    const period = searchParams.get("period") || "month"

    let dateFilter = ""
    if (period === "day") {
      dateFilter = `AND t.date = CURRENT_DATE`
    } else if (period === "week") {
      dateFilter = `AND t.date >= CURRENT_DATE - INTERVAL '7 days'`
    } else if (period === "month") {
      dateFilter = `AND t.date >= DATE_TRUNC('month', CURRENT_DATE)`
    } else if (period === "year") {
      dateFilter = `AND t.date >= DATE_TRUNC('year', CURRENT_DATE)`
    }

    let results
    try {
      results = await sql`
        SELECT 
          c.name as category_name,
          c.color as category_color,
          COALESCE(SUM(t.amount), 0) as total
        FROM categories c
        LEFT JOIN transactions t ON c.id = t.category_id 
          AND t.type = ${type}
          ${dateFilter ? sql.unsafe(dateFilter) : sql``}
        WHERE c.type = ${type}
        GROUP BY c.id, c.name, c.color
        HAVING COALESCE(SUM(t.amount), 0) > 0
        ORDER BY total DESC
        LIMIT 10
      `
    } catch (queryError: any) {
      console.error("[v0] Query error in category-summary:", queryError?.message)
      return NextResponse.json([])
    }

    if (!results || results.length === 0) {
      return NextResponse.json([])
    }

    const total = results.reduce((sum, item) => sum + Number(item.total), 0)

    const summary = results.map((item) => ({
      category_name: item.category_name,
      category_color: item.category_color || "gray",
      total: Number(item.total),
      percentage: total > 0 ? (Number(item.total) / total) * 100 : 0,
    }))

    return NextResponse.json(summary)
  } catch (error: any) {
    console.error("[v0] Error fetching category summary:", error?.message || error)
    return NextResponse.json([])
  }
}
