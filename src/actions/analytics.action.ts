"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { cache } from "react";

export const getPipelineAggregatesAction = cache(async function getPipelineAggregatesAction() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return { success: false as const, error: "Unauthorized" };
    }
    if (session.user.role !== "MANAGER" && session.user.role !== "ADMIN" && session.user.role !== "OWNER") {
      return { success: false as const, error: "Forbidden" };
    }
    
    const tenantId = session.user.tenantId;
    const db = withTenant(tenantId);

    // 1 & 2. Execute aggregates and pipeline identification in parallel
    const [aggregates, defaultPipelineResult] = await Promise.all([
      db.deal.groupBy({
        by: ["stageId"],
        _sum: { value: true },
        _count: { id: true },
      }),
      db.pipeline.findFirst({
        where: { isDefault: true },
        include: {
          stages: {
            select: { id: true, name: true, sortOrder: true },
            orderBy: { sortOrder: "asc" }
          }
        }
      }).then(p => p || db.pipeline.findFirst({
        include: {
          stages: {
            select: { id: true, name: true, sortOrder: true },
            orderBy: { sortOrder: "asc" }
          }
        }
      }))
    ]);

    if (!defaultPipelineResult) {
      return { success: true as const, data: [] };
    }

    // 3. Map aggregates to stage names for the specific pipeline
    const mappedData = defaultPipelineResult.stages.map(stage => {
      const agg = aggregates.find(a => a.stageId === stage.id);
      return {
        stage: stage.name,
        totalValue: agg?._sum?.value || 0,
        count: agg?._count?.id || 0,
      };
    });

    return { success: true as const, data: mappedData };
  } catch (error: any) {
    console.error("[getPipelineAggregatesAction] Error:", error);
    return { success: false as const, error: "Failed to fetch pipeline aggregates" };
  }
});
