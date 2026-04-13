import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { redirect } from "next/navigation";
import { ScoringConfigForm } from "@/components/settings/scoring-config-form";

export default async function LeadScoringSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");
  
  const tenantId = session.user.tenantId;
  const db = withTenant(tenantId);
  const config = await db.leadScoringConfig.findUnique({
    where: { tenantId }
  });

  const defaultWeights = {
    profileCompleteness: 20,
    companyFit: 20,
    titleSeniority: 20,
    engagement: 20,
    recency: 20
  };

  const weights = (config?.fieldWeights as any) || defaultWeights;
  const decayRate = config?.decayRate || 0.05;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">AI Lead Scoring</h3>
        <p className="text-sm text-muted-foreground">
          Configure the weights and signals used to calculate lead scores.
        </p>
      </div>

      <ScoringConfigForm initialWeights={weights} decayRate={decayRate} />
    </div>
  );
}
