import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EnrichmentConfig } from "@/components/settings/enrichment-config";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { redirect } from "next/navigation";
import { startOfMonth } from "date-fns";

export default async function EnrichmentSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");
  const tenantId = session.user.tenantId;
  const db = withTenant(tenantId) as any;

  const currentMonthStart = startOfMonth(new Date());

  // Fetch configured budgets
  const budgets = await db.apiCreditBudget.findMany({});

  // Calculate usage for this month per provider
  const usageStats = await db.apiCreditUsage.groupBy({
    by: ['provider'],
    where: { 
      createdAt: { gte: currentMonthStart }
    },
    _sum: {
      creditsUsed: true
    }
  });

  const getLimit = (providerId: string, defaultLimit: number) => {
    const b = budgets.find((b: any) => b.provider === providerId);
    return b ? b.monthlyLimit : defaultLimit;
  };

  const getUsage = (providerId: string) => {
    const u = usageStats.find((u: any) => u.provider === providerId);
    return u && u._sum.creditsUsed ? u._sum.creditsUsed : 0;
  };

  const providersConfig = [
    {
      id: "APOLLO",
      name: "Apollo",
      description: "Best for all-in-one generic enrichment (emails, phones, company info). Recommended as 1st tier.",
      active: true,
      limit: getLimit("APOLLO", 100),
      usage: getUsage("APOLLO")
    },
    {
      id: "HUNTER",
      name: "Hunter.io",
      description: "Fallback for finding emails when Apollo fails. Focused purely on email generation.",
      active: true,
      limit: getLimit("HUNTER", 50),
      usage: getUsage("HUNTER")
    },
    {
      id: "ROCKETREACH",
      name: "RocketReach",
      description: "Fallback for finding direct mobile/work phone numbers. More expensive, best used selectively.",
      active: true,
      limit: getLimit("ROCKETREACH", 10),
      usage: getUsage("ROCKETREACH")
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Data Enrichment</h3>
        <p className="text-sm text-muted-foreground">
          Configure API providers, limits, and waterfall settings for contact and company enrichment.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Provider Waterfall & Limits</CardTitle>
          <CardDescription>
            The Waterfall Engine tries providers in this exact order. Configure monthly budgets per provider
            to prevent runway API usage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EnrichmentConfig providers={providersConfig} />
        </CardContent>
      </Card>
    </div>
  );
}
