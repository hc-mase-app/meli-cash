"use client"

import { ArrowDownRight, ArrowUpRight, ArrowLeftRight, Edit, MoreVertical, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { formatCurrency } from "@/lib/currency"
import { formatDate } from "@/lib/date-utils"
import type { Transaction } from "@/lib/db"
import { cn } from "@/lib/utils"

type TransactionItemProps = {
  transaction: Transaction
  onEdit: (transaction: Transaction) => void
  onDelete: (id: number) => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === "income"
  const isTransfer = transaction.type === "transfer"

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div
              className={cn(
                "p-2 rounded-full",
                isIncome
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : isTransfer
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "bg-red-500/10 text-red-600 dark:text-red-400",
              )}
            >
              {isIncome ? (
                <ArrowUpRight className="h-5 w-5" />
              ) : isTransfer ? (
                <ArrowLeftRight className="h-5 w-5" />
              ) : (
                <ArrowDownRight className="h-5 w-5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium truncate">
                  {isTransfer
                    ? `${transaction.account_name} → ${transaction.to_account_name}`
                    : transaction.category_name || "Tanpa Kategori"}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <span>{formatDate(transaction.date)}</span>
                {!isTransfer && transaction.account_name && (
                  <>
                    <span>•</span>
                    <span>{transaction.account_name}</span>
                  </>
                )}
                {transaction.description && (
                  <>
                    <span>•</span>
                    <span className="truncate">{transaction.description}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p
                className={cn(
                  "font-semibold text-lg",
                  isIncome
                    ? "text-emerald-600 dark:text-emerald-400"
                    : isTransfer
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-red-600 dark:text-red-400",
                )}
              >
                {isIncome ? "+" : isTransfer ? "" : "-"} {formatCurrency(transaction.amount)}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(transaction)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete(transaction.id)} className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Hapus
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
