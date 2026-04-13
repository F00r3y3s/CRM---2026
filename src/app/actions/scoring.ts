"use server";
import { scoringQueue } from "@/lib/queue/scoring.queue";
import { revalidatePath } from "next/cache";

export async function recalculateScoreAction(tenantId: string, contactId: string) {
  try {
    await scoringQueue.add("RECALCULATE_SCORE", { tenantId, contactId });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function applyWeeklyDecayAction(tenantId: string) {
  try {
    await scoringQueue.add("WEEKLY_DECAY", { tenantId });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function saveScoringConfigAction(input: {
  weights: {
    profileCompleteness: number;
    companyFit: number;
    titleSeniority: number;
    engagement: number;
    recency: number;
  };
  decayRate: number;
}) {
  try {
    const { auth } = await import("@/lib/auth");
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    const { withTenant } = await import("@/lib/db/rls-prisma");
    const db = withTenant(session.user.tenantId);

    const existing = await db.leadScoringConfig.findUnique({
      where: { tenantId: session.user.tenantId }
    });

    if (existing) {
      await db.leadScoringConfig.update({
        where: { id: existing.id },
        data: {
          fieldWeights: input.weights as any,
          decayRate: input.decayRate,
        }
      });
    } else {
      await db.leadScoringConfig.create({
        data: {
          tenantId: session.user.tenantId,
          fieldWeights: input.weights as any,
          decayRate: input.decayRate,
        }
      });
    }

    revalidatePath("/settings/scoring");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
