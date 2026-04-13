import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { startOfMonth, format } from "date-fns";
import { Progress } from "@/components/ui/progress";

export default async function CreditUsagePage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");
  const tenantId = session.user.tenantId;
  const db = withTenant(tenantId) as any;

  const currentMonthStart = startOfMonth(new Date());

  // Get budgets
  const budgets = await db.apiCreditBudget.findMany({});

  // Get current month usage grouped by provider
  const usageByProvider = await db.apiCreditUsage.groupBy({
    by: ["provider"],
    where: {
      createdAt: { gte: currentMonthStart },
    },
    _sum: { creditsUsed: true },
    _count: true,
  });

  // Get recent usage log (last 20 entries)
  const recentUsage = await db.apiCreditUsage.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const providers = ["APOLLO", "HUNTER", "ROCKETREACH"];
  const providerLabels: Record<string, string> = {
    APOLLO: "Apollo",
    HUNTER: "Hunter.io",
    ROCKETREACH: "RocketReach",
  };

  const getUsage = (providerId: string) => {
    const u = usageByProvider.find((u: any) => u.provider === providerId);
    return u?._sum?.creditsUsed || 0;
  };

  const getLimit = (providerId: string) => {
    const b = budgets.find((b: any) => b.provider === providerId);
    return b?.monthlyLimit || 0;
  };

  const getRequestCount = (providerId: string) => {
    const u = usageByProvider.find((u: any) => u.provider === providerId);
    return u?._count || 0;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">API Credit Usage</h3>
        <p className="text-sm text-muted-foreground">
          Monitor enrichment API credit consumption for {format(currentMonthStart, "MMMM yyyy")}.
        </p>
      </div>

      {/* Provider Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {providers.map((provider) => {
          const usage = getUsage(provider);
          const limit = getLimit(provider);
          const pct = limit > 0 ? Math.min(Math.round((usage / limit) * 100), 100) : 0;
          const requests = getRequestCount(provider);

          return (
            <Card key={provider}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-medium">{providerLabels[provider]}</CardTitle>
                  <Badge
                    variant={pct >= 90 ? "destructive" : pct >= 70 ? "secondary" : "outline"}
                  >
                    {pct}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Progress value={pct} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{usage} / {limit || "∞"} credits</span>
                    <span>{requests} requests</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent API Calls</CardTitle>
          <CardDescription>Last 20 enrichment API credit usages.</CardDescription>
        </CardHeader>
        <CardContent>
          {recentUsage.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">
              No API calls recorded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {recentUsage.map((entry: any) => (
                <div key={entry.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-xs font-mono">
                      {entry.provider}
                    </Badge>
                    <span className="text-muted-foreground">{entry.operation}</span>
                  </div>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <span>{entry.creditsUsed} credit{entry.creditsUsed !== 1 ? "s" : ""}</span>
                    <span className="text-xs">{format(new Date(entry.createdAt), "MMM d, HH:mm")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
