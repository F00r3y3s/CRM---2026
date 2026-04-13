import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full flex flex-col space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your CRM configuration and preferences."
      />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1 h-fit">
          <CardContent className="pt-6">
            <SettingsNav />
          </CardContent>
        </Card>
        <div className="lg:col-span-3">
          {children}
        </div>
      </div>
    </div>
  );
}
