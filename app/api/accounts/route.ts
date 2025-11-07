import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const accounts = await sql`
      SELECT * FROM accounts
      WHERE is_active = true
      ORDER BY created_at ASC
    `

    return NextResponse.json({ accounts: accounts || [] })
  } catch (error) {
    console.error("[v0] Error fetching accounts:", error)
    return NextResponse.json({ accounts: [], error: "Failed to fetch accounts" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, type, icon, color, initial_balance, description } = body

    if (!name || !type) {
      return NextResponse.json({ error: "Name and type are required" }, { status: 400 })
    }

    const balance = initial_balance || 0

    const result = await sql`
      INSERT INTO accounts (name, type, icon, color, initial_balance, current_balance, description)
      VALUES (${name}, ${type}, ${icon || null}, ${color || null}, ${balance}, ${balance}, ${description || null})
      RETURNING *
    `

    return NextResponse.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating account:", error)
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 })
  }
}
