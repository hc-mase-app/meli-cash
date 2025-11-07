export const mockDashboardStats = {
  totalIncome: 16950000,
  totalExpense: 2100000,
  balance: 16950000,
  transactionCount: 3,
  error: null,
}

export const mockAccounts = [
  {
    id: 1,
    name: "Bank BCA",
    balance: 16950000,
    type: "bank" as const,
    icon: "🏦",
    color: "#0066CC",
    currency: "IDR",
    is_active: true,
    notes: null,
    created_at: "2025-11-07",
    updated_at: "2025-11-07",
  },
  {
    id: 2,
    name: "Cash",
    balance: 0,
    type: "cash" as const,
    icon: "💵",
    color: "#00AA00",
    currency: "IDR",
    is_active: true,
    notes: null,
    created_at: "2025-11-07",
    updated_at: "2025-11-07",
  },
]

export const mockTransactions = [
  {
    id: 1,
    type: "expense" as const,
    amount: 1250000,
    description: "Beli Makan dan minum di luar",
    date: "2025-11-07",
    category_id: 1,
    account_id: 1,
    to_account_id: null,
    created_at: "2025-11-07T03:22:53.000Z",
    updated_at: "2025-11-07T03:22:53.000Z",
    category_name: "Makanan",
    category_icon: "🍔",
    category_color: "#FF6B6B",
    account_name: "Bank BCA",
  },
  {
    id: 2,
    type: "income" as const,
    amount: 16950000,
    description: "Gaji Oktober",
    date: "2025-11-07",
    category_id: 2,
    account_id: 2,
    to_account_id: null,
    created_at: "2025-11-07T04:23:29.687Z",
    updated_at: "2025-11-07T04:23:29.687Z",
    category_name: "Gaji",
    category_icon: "💰",
    category_color: "#51CF66",
    account_name: "Cash",
  },
  {
    id: 3,
    type: "expense" as const,
    amount: 850000,
    description: "Beli makan AIRES",
    date: "2025-11-07",
    category_id: 1,
    account_id: 2,
    to_account_id: null,
    created_at: "2025-11-07T05:02:22.243Z",
    updated_at: "2025-11-07T05:02:22.243Z",
    category_name: "Makanan",
    category_icon: "🍔",
    category_color: "#FF6B6B",
    account_name: "Cash",
  },
]

export const mockCategories = [
  {
    id: 1,
    name: "Makanan",
    type: "expense" as const,
    icon: "🍔",
    color: "#FF6B6B",
    created_at: "2025-11-07",
  },
  {
    id: 2,
    name: "Gaji",
    type: "income" as const,
    icon: "💰",
    color: "#51CF66",
    created_at: "2025-11-07",
  },
  {
    id: 3,
    name: "Transport",
    type: "expense" as const,
    icon: "🚗",
    color: "#339AF0",
    created_at: "2025-11-07",
  },
]

export const mockCategorySummary = [
  { category_name: "Makanan", category_color: "#FF6B6B", total: 2100000, percentage: 100 },
]

export const mockTrends = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(2025, 10, i + 1).toISOString().split("T")[0],
  income: Math.random() > 0.7 ? Math.floor(Math.random() * 5000000) : 0,
  expense: Math.floor(Math.random() * 500000),
}))

// Helper to check if we're in mock mode
export const isMockMode = !process.env.NEON_DATABASE_URL
