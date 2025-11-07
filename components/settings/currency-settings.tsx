"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"

const currencies = [
  { value: "IDR", label: "IDR (Rupiah Indonesia)" },
  { value: "USD", label: "USD (US Dollar)" },
  { value: "EUR", label: "EUR (Euro)" },
  { value: "GBP", label: "GBP (British Pound)" },
  { value: "JPY", label: "JPY (Japanese Yen)" },
  { value: "SGD", label: "SGD (Singapore Dollar)" },
]

const dateFormats = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/12/2024)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2024)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2024-12-31)" },
]

export function CurrencySettings() {
  const [currency, setCurrency] = useState("IDR")
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY")
  const [loading, setLoading] = useState(true)
  const { addToast } = useToast()

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    try {
      const res = await fetch("/api/settings")
      const data = await res.json()

      if (data.currency) setCurrency(data.currency)
      if (data.dateFormat) setDateFormat(data.dateFormat)
    } catch (error) {
      console.error("[v0] Error fetching settings:", error)
    } finally {
      setLoading(false)
    }
  }

  async function updateSetting(key: string, value: string) {
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      })

      addToast({
        title: "Berhasil!",
        description: "Pengaturan berhasil disimpan",
        variant: "success",
      })
    } catch (error) {
      addToast({
        title: "Error",
        description: "Gagal menyimpan pengaturan",
        variant: "destructive",
      })
    }
  }

  if (loading) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Format Mata Uang & Tanggal</CardTitle>
        <CardDescription>Atur format tampilan mata uang dan tanggal</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currency">Mata Uang</Label>
          <Select
            value={currency}
            onValueChange={(value) => {
              setCurrency(value)
              updateSetting("currency", value)
            }}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((curr) => (
                <SelectItem key={curr.value} value={curr.value}>
                  {curr.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date-format">Format Tanggal</Label>
          <Select
            value={dateFormat}
            onValueChange={(value) => {
              setDateFormat(value)
              updateSetting("dateFormat", value)
            }}
          >
            <SelectTrigger id="date-format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dateFormats.map((format) => (
                <SelectItem key={format.value} value={format.value}>
                  {format.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}
