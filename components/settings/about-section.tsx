import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User } from "lucide-react"

export function AboutSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tentang Aplikasi</CardTitle>
        <CardDescription>Informasi versi dan teknologi</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Versi</span>
          <Badge variant="secondary">1.0.1</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Build</span>
          <span className="text-sm font-mono">2025.11</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Pembuat</span>
          </div>
          <span className="text-sm font-semibold">Yan Firdaus</span>
        </div>

        <div className="pt-3 border-t">
          <p className="text-sm text-muted-foreground">
            Meli Cash adalah aplikasi PWA untuk mengelola keuangan pribadi dengan fitur tracking pemasukan, pengeluaran,
            multi-account, dan laporan keuangan lengkap.
          </p>
        </div>

        <div className="pt-3 border-t space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">Teknologi:</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">Next.js 16</Badge>
            <Badge variant="outline">React 19</Badge>
            <Badge variant="outline">TypeScript</Badge>
            <Badge variant="outline">Tailwind CSS</Badge>
            <Badge variant="outline">Neon Database</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
