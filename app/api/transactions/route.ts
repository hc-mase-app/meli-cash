import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search") || ""
    const type = searchParams.get("type")
    const categoryId = searchParams.get("categoryId")
    const category = searchParams.get("category") // Added category name filter
    const accountId = searchParams.get("accountId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const offset = (page - 1) * limit

    console.log("[v0] Transaction query params:", {
      page,
      limit,
      search,
      type,
      categoryId,
      category,
      accountId,
      startDate,
      endDate,
    })

    let transactions: any[] = []
    let total = 0

    if (startDate && endDate && type && category) {
      // Filter by date range, type, and category name
      transactions = await sql`
        SELECT 
          t.*,
          c.name as category_name,
          c.icon as category_icon,
          c.color as category_color,
          a.name as account_name,
          ta.name as to_account_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        LEFT JOIN accounts ta ON t.to_account_id = ta.id
        WHERE t.type = ${type}
          AND c.name = ${category}
          AND t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
        ORDER BY t.date DESC, t.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.type = ${type}
          AND c.name = ${category}
          AND t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
      `
      total = countResult[0] ? Number(countResult[0].total) : 0
    } else if (startDate && endDate && type) {
      // Filter by date range and type
      transactions = await sql`
        SELECT 
          t.*,
          c.name as category_name,
          c.icon as category_icon,
          c.color as category_color,
          a.name as account_name,
          ta.name as to_account_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        LEFT JOIN accounts ta ON t.to_account_id = ta.id
        WHERE t.type = ${type}
          AND t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
        ORDER BY t.date DESC, t.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM transactions t
        WHERE t.type = ${type}
          AND t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
      `
      total = countResult[0] ? Number(countResult[0].total) : 0
    } else if (startDate && endDate) {
      // Filter by date range only
      transactions = await sql`
        SELECT 
          t.*,
          c.name as category_name,
          c.icon as category_icon,
          c.color as category_color,
          a.name as account_name,
          ta.name as to_account_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        LEFT JOIN accounts ta ON t.to_account_id = ta.id
        WHERE t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
        ORDER BY t.date DESC, t.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM transactions t
        WHERE t.date >= ${startDate}::DATE 
          AND t.date <= ${endDate}::DATE
      `
      total = countResult[0] ? Number(countResult[0].total) : 0
    } else if (type) {
      // Filter by type only
      transactions = await sql`
        SELECT 
          t.*,
          c.name as category_name,
          c.icon as category_icon,
          c.color as category_color,
          a.name as account_name,
          ta.name as to_account_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        LEFT JOIN accounts ta ON t.to_account_id = ta.id
        WHERE t.type = ${type}
        ORDER BY t.date DESC, t.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM transactions t
        WHERE t.type = ${type}
      `
      total = countResult[0] ? Number(countResult[0].total) : 0
    } else {
      // No filters
      transactions = await sql`
        SELECT 
          t.*,
          c.name as category_name,
          c.icon as category_icon,
          c.color as category_color,
          a.name as account_name,
          ta.name as to_account_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        LEFT JOIN accounts ta ON t.to_account_id = ta.id
        ORDER BY t.date DESC, t.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total
        FROM transactions t
      `
      total = countResult[0] ? Number(countResult[0].total) : 0
    }

    console.log("[v0] Fetched transactions count:", transactions?.length || 0)
    console.log("[v0] Total transactions found:", total)

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      transactions: transactions || [],
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching transactions:", error)
    return NextResponse.json(
      {
        transactions: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0,
        },
        error: "Failed to fetch transactions",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { amount, type, category_id, account_id, to_account_id, description, date } = body

    if (!amount || !type || !date) {
      return NextResponse.json({ error: "Amount, type, and date are required" }, { status: 400 })
    }

    if (!account_id) {
      return NextResponse.json({ error: "Account is required" }, { status: 400 })
    }

    if (type === "transfer" && !to_account_id) {
      return NextResponse.json({ error: "Destination account is required for transfer" }, { status: 400 })
    }

    const finalCategoryId = type === "transfer" ? null : category_id

    const result = await sql`
      INSERT INTO transactions (amount, type, category_id, account_id, to_account_id, description, date)
      VALUES (${amount}, ${type}, ${finalCategoryId || null}, ${account_id}, ${to_account_id || null}, ${description || null}, ${date})
      RETURNING *
    `

    return NextResponse.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating transaction:", error)
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
  }
}
