import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    if (!process.env.NEON_DATABASE_URL) {
      console.log("[v0] Database not configured, returning empty data")
      return NextResponse.json({
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        transactionCount: 0,
        accountBalances: [],
        error: "Database not configured",
      })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "month"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let accountBalances: any[] = []
    let totalBalance = 0
    try {
      const accountsResult = await sql`
        SELECT 
          id as account_id,
          name as account_name,
          type as account_type,
          icon as account_icon,
          color as account_color,
          balance
        FROM accounts
        WHERE is_active = true
        ORDER BY balance DESC
      `
      accountBalances = Array.isArray(accountsResult) ? accountsResult : []
      totalBalance = accountBalances.reduce((sum, account) => sum + Number(account.balance || 0), 0)
    } catch (accountError: any) {
      if (!accountError?.message?.includes("does not exist")) {
        console.error("[v0] Error fetching account balances:", accountError)
      }
    }

    let stats
    if (startDate && endDate) {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
        WHERE date BETWEEN ${startDate} AND ${endDate}
      `
    } else if (period === "day") {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
        WHERE date = CURRENT_DATE
      `
    } else if (period === "week") {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
        WHERE date >= CURRENT_DATE - INTERVAL '7 days'
      `
    } else if (period === "month") {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
        WHERE date >= DATE_TRUNC('month', CURRENT_DATE)
      `
    } else if (period === "year") {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
        WHERE date >= DATE_TRUNC('year', CURRENT_DATE)
      `
    } else {
      stats = await sql`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
          COUNT(*) as transaction_count
        FROM transactions
      `
    }

    const statsRow = Array.isArray(stats) && stats.length > 0 ? stats[0] : null
    const totalIncome = statsRow ? Number(statsRow.total_income || 0) : 0
    const totalExpense = statsRow ? Number(statsRow.total_expense || 0) : 0
    const transactionCount = statsRow ? Number(statsRow.transaction_count || 0) : 0

    return NextResponse.json({
      totalIncome,
      totalExpense,
      balance: totalBalance,
      transactionCount,
      accountBalances,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching dashboard stats:", error?.message || error)
    return NextResponse.json(
      {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        transactionCount: 0,
        accountBalances: [],
        error: error?.message || "Unknown error",
      },
      { status: 200 },
    ) // Return 200 with error field instead of 500
  }
}
