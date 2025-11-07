import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    if (!process.env.NEON_DATABASE_URL) {
      console.log("[v0] Database not configured, returning empty trends")
      return NextResponse.json([])
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "month"

    let groupBy = ""
    let dateFormat = ""

    if (period === "week" || period === "day") {
      groupBy = `DATE(date)`
      dateFormat = `TO_CHAR(DATE(date), 'DD/MM')`
    } else if (period === "month") {
      groupBy = `DATE(date)`
      dateFormat = `TO_CHAR(DATE(date), 'DD/MM')`
    } else {
      groupBy = `DATE_TRUNC('month', date)`
      dateFormat = `TO_CHAR(DATE_TRUNC('month', date), 'Mon YYYY')`
    }

    let dateFilter = ""
    if (period === "day") {
      dateFilter = `WHERE date = CURRENT_DATE`
    } else if (period === "week") {
      dateFilter = `WHERE date >= CURRENT_DATE - INTERVAL '7 days'`
    } else if (period === "month") {
      dateFilter = `WHERE date >= DATE_TRUNC('month', CURRENT_DATE)`
    } else {
      dateFilter = `WHERE date >= DATE_TRUNC('year', CURRENT_DATE)`
    }

    let results
    try {
      results = await sql.unsafe(`
        SELECT 
          ${dateFormat} as period,
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
        FROM transactions
        ${dateFilter}
        GROUP BY ${groupBy}
        ORDER BY ${groupBy} ASC
        LIMIT 30
      `)
    } catch (queryError: any) {
      console.error("[v0] Query error in trends:", queryError?.message)
      return NextResponse.json([])
    }

    if (!results || !Array.isArray(results)) {
      return NextResponse.json([])
    }

    const trends = results.map((item) => ({
      period: item.period,
      income: Number(item.income),
      expense: Number(item.expense),
    }))

    return NextResponse.json(trends)
  } catch (error: any) {
    console.error("[v0] Error fetching trends:", error?.message || error)
    return NextResponse.json([])
  }
}
