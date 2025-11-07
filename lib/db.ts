import { neon } from "@neondatabase/serverless"

export const sql = process.env.NEON_DATABASE_URL
  ? neon(process.env.NEON_DATABASE_URL)
  : ((() => {
      throw new Error("Database not configured")
    }) as any)

export type Transaction = {
  id: number
  amount: number
  type: "income" | "expense" | "transfer"
  category_id: number | null
  account_id: number | null
  to_account_id: number | null
  description: string | null
  date: string
  created_at: string
  updated_at: string
  category_name?: string
  category_icon?: string
  category_color?: string
  account_name?: string
  to_account_name?: string
}

export type Category = {
  id: number
  name: string
  type: "income" | "expense"
  icon: string | null
  color: string | null
  created_at: string
}

export type Setting = {
  id: number
  key: string
  value: string | null
  updated_at: string
}

export type DashboardStats = {
  totalIncome: number
  totalExpense: number
  balance: number
  transactionCount: number
  accountBalances?: Array<{
    account_id: number
    account_name: string
    account_type: string
    account_icon: string
    account_color: string
    balance: number
  }>
}

export type CategorySummary = {
  category_name: string
  category_color: string
  total: number
  percentage: number
}

export type Account = {
  id: number
  name: string
  type: "bank" | "cash" | "ewallet" | "investment" | "other"
  balance: number
  currency: string
  icon: string | null
  color: string | null
  is_active: boolean
  notes: string | null
  created_at: string
  updated_at: string
}
