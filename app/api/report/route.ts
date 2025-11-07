import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    if (!startDate || !endDate) {
      return NextResponse.json({ error: "Start date and end date are required" }, { status: 400 })
    }

    // Get summary stats
    const stats = await sql`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
        COUNT(*) as transaction_count
      FROM transactions
      WHERE date BETWEEN ${startDate} AND ${endDate}
    `

    // Get transactions with category info
    const transactions = await sql`
      SELECT 
        t.id,
        t.amount,
        t.type,
        t.description,
        t.date,
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.date BETWEEN ${startDate} AND ${endDate}
      ORDER BY t.date DESC, t.created_at DESC
    `

    // Get category breakdown
    const categoryBreakdown = await sql`
      SELECT 
        c.name as category_name,
        c.type as category_type,
        c.color as category_color,
        COALESCE(SUM(t.amount), 0) as total
      FROM categories c
      LEFT JOIN transactions t ON c.id = t.category_id 
        AND t.date BETWEEN ${startDate} AND ${endDate}
      GROUP BY c.id, c.name, c.type, c.color
      HAVING COALESCE(SUM(t.amount), 0) > 0
      ORDER BY total DESC
    `

    const totalIncome = Number(stats[0].total_income)
    const totalExpense = Number(stats[0].total_expense)
    const balance = totalIncome - totalExpense

    return NextResponse.json({
      summary: {
        totalIncome,
        totalExpense,
        balance,
        transactionCount: Number(stats[0].transaction_count),
      },
      transactions: transactions.map((t) => ({
        ...t,
        amount: Number(t.amount),
      })),
      categoryBreakdown: categoryBreakdown.map((c) => ({
        ...c,
        total: Number(c.total),
      })),
    })
  } catch (error) {
    console.error("[v0] Error fetching report:", error)
    return NextResponse.json({ error: "Failed to fetch report" }, { status: 500 })
  }
}
