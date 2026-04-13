import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { redirect } from "next/navigation";
import { DuplicateCandidateCard } from "@/components/settings/duplicate-candidate-card";

export default async function DeduplicationSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");
  const tenantId = session.user.tenantId;
  const db = withTenant(tenantId);

  // Fetch pending candidate metadata plus entity basic fields to render
  const pendingCandidates = await db.duplicateCandidate.findMany({
    where: { status: "PENDING", entityType: "Contact" }, // Just contact for MVP
    take: 10,
    orderBy: { confidence: "desc" },
  });

  // For full fidelity, we're fetching individual entities sequentially inside the page.
  // We can optimize this if needed, but since it's just 10 maximum it's fine.
  const candidatesWithData = await Promise.all(
    pendingCandidates.map(async (cand: any) => {
      const entityA = await db.contact.findUnique({ where: { id: cand.entityIdA } });
      const entityB = await db.contact.findUnique({ where: { id: cand.entityIdB } });
      return { ...cand, entityA, entityB };
    })
  );

  const cleanCandidates = candidatesWithData.filter((c: any) => c.entityA && c.entityB);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Deduplication</h3>
        <p className="text-sm text-muted-foreground">
          Review and resolve duplicate contact/company candidates.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Candidates ({cleanCandidates.length})</CardTitle>
          <CardDescription>These records share exact or highly similar data points and might be duplicates.</CardDescription>
        </CardHeader>
        <CardContent>
          {cleanCandidates.length === 0 ? (
            <div className="text-sm text-center py-8 text-muted-foreground border border-dashed rounded-lg">
              No duplicate candidates found.
            </div>
          ) : (
            <div className="space-y-4">
              {cleanCandidates.map((c: any) => (
                <DuplicateCandidateCard
                  key={c.id}
                  candidateId={c.id}
                  matchType={c.matchType}
                  confidence={c.confidence}
                  entityA={c.entityA}
                  entityB={c.entityB}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
