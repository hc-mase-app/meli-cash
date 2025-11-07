import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const [transactions, categories, settings] = await Promise.all([
      sql`SELECT * FROM transactions ORDER BY date DESC`,
      sql`SELECT * FROM categories ORDER BY type, name`,
      sql`SELECT * FROM settings`,
    ])

    const backup = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      data: {
        transactions,
        categories,
        settings,
      },
    }

    return NextResponse.json(backup)
  } catch (error) {
    console.error("[v0] Error creating backup:", error)
    return NextResponse.json({ error: "Failed to create backup" }, { status: 500 })
  }
}
