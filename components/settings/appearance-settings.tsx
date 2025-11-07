"use client"

import { Moon, Sun, Monitor } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useTheme } from "@/components/providers/theme-provider"

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tampilan</CardTitle>
        <CardDescription>Atur tema aplikasi sesuai preferensi Anda</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup value={theme} onValueChange={(value: any) => setTheme(value)}>
          <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="light" id="light" />
            <Label htmlFor="light" className="flex items-center gap-3 cursor-pointer flex-1">
              <Sun className="h-5 w-5" />
              <div>
                <div className="font-medium">Light</div>
                <div className="text-sm text-muted-foreground">Tema terang</div>
              </div>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="dark" id="dark" />
            <Label htmlFor="dark" className="flex items-center gap-3 cursor-pointer flex-1">
              <Moon className="h-5 w-5" />
              <div>
                <div className="font-medium">Dark</div>
                <div className="text-sm text-muted-foreground">Tema gelap</div>
              </div>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="system" id="system" />
            <Label htmlFor="system" className="flex items-center gap-3 cursor-pointer flex-1">
              <Monitor className="h-5 w-5" />
              <div>
                <div className="font-medium">System</div>
                <div className="text-sm text-muted-foreground">Ikuti pengaturan sistem</div>
              </div>
            </Label>
          </div>
        </RadioGroup>
      </CardContent>
    </Card>
  )
}
