import { AppearanceSettings } from "@/components/settings/appearance-settings"
import { CurrencySettings } from "@/components/settings/currency-settings"
import { DataManagement } from "@/components/settings/data-management"
import { NotificationSettings } from "@/components/settings/notification-settings"
import { AboutSection } from "@/components/settings/about-section"
import { CategoryManagement } from "@/components/settings/category-management"

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pengaturan</h1>
        <p className="text-muted-foreground">Kelola preferensi dan konfigurasi aplikasi</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <AppearanceSettings />
          <CurrencySettings />
          <NotificationSettings />
        </div>

        <div className="space-y-6">
          <CategoryManagement />
          <DataManagement />
          <AboutSection />
        </div>
      </div>
    </div>
  )
}
