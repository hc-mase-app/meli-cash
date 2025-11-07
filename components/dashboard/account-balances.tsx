"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/currency"
import { Wallet } from "lucide-react"
import * as LucideIcons from "lucide-react"

type AccountBalance = {
  account_id: number
  account_name: string
  account_type: string
  account_icon?: string
  account_color?: string
  balance: number
}

type AccountBalancesProps = {
  accounts: AccountBalance[]
}

export function AccountBalances({ accounts }: AccountBalancesProps) {
  if (!accounts || accounts.length === 0) {
    return null
  }

  const getIcon = (iconName?: string) => {
    if (!iconName) return Wallet
    const Icon = (LucideIcons as any)[iconName]
    return Icon || Wallet
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0)

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Saldo Akun</CardTitle>
        <CardDescription className="text-xs">Per akun</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {accounts.map((account) => {
          const Icon = getIcon(account.account_icon)
          const balance = Number(account.balance || 0)

          return (
            <div
              key={account.account_id}
              className="flex items-center gap-2 p-2 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
            >
              <div className="p-1.5 rounded-md" style={{ backgroundColor: `${account.account_color}20` }}>
                <Icon className="h-4 w-4" style={{ color: account.account_color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{account.account_name}</p>
                <p className="text-sm font-semibold">{formatCurrency(balance)}</p>
              </div>
            </div>
          )
        })}

        <div className="pt-2 border-t flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Total</span>
          <span className="text-base font-bold">{formatCurrency(totalBalance)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
