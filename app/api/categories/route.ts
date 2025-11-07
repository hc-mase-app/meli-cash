import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    let query
    if (type) {
      query = await sql`
        SELECT * FROM categories
        WHERE type = ${type}
        ORDER BY name ASC
      `
    } else {
      query = await sql`
        SELECT * FROM categories
        ORDER BY type, name ASC
      `
    }

    return NextResponse.json(query)
  } catch (error) {
    console.error("[v0] Error fetching categories:", error)
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, type, icon, color } = body

    if (!name || !type) {
      return NextResponse.json({ error: "Name and type are required" }, { status: 400 })
    }

    if (!["income", "expense"].includes(type)) {
      return NextResponse.json({ error: "Type must be 'income' or 'expense'" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO categories (name, type, icon, color)
      VALUES (${name}, ${type}, ${icon || "Tag"}, ${color || "gray"})
      RETURNING *
    `

    return NextResponse.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating category:", error)
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
