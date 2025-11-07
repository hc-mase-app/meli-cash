import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { name, type, icon, color } = body
    const id = Number.parseInt(params.id)

    if (!name || !type) {
      return NextResponse.json({ error: "Name and type are required" }, { status: 400 })
    }

    if (!["income", "expense"].includes(type)) {
      return NextResponse.json({ error: "Type must be 'income' or 'expense'" }, { status: 400 })
    }

    const result = await sql`
      UPDATE categories
      SET name = ${name}, 
          type = ${type}, 
          icon = ${icon || "Tag"}, 
          color = ${color || "gray"}
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("[v0] Error updating category:", error)
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    // Check if category is being used
    const usage = await sql`
      SELECT COUNT(*) as count
      FROM transactions
      WHERE category_id = ${id}
    `

    if (usage[0].count > 0) {
      return NextResponse.json({ error: "Cannot delete category that is being used by transactions" }, { status: 400 })
    }

    const result = await sql`
      DELETE FROM categories
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting category:", error)
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 })
  }
}
