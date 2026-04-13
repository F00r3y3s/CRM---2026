"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { 
  TOTAL_CREDITS_MVP, 
  ACTION_LABELS, 
  type CreditEventItem, 
  type BillingOverviewData 
} from "@/lib/billing-utils";
import { cache } from "react";

type BillingOverviewResult =
  | { success: true; data: BillingOverviewData }
  | { success: false; error: string };

/**
 * Server Action: fetch billing overview for Admin users only.
 * Returns available credits, total credit allotment, and the last 20 credit events.
 * Non-Admins receive a Forbidden error — enforced server-side.
 */
export const getBillingOverviewAction = cache(async function getBillingOverviewAction(): Promise<BillingOverviewResult> {
  try {
    const session = await auth();

    if (!session?.user?.tenantId) {
      return { success: false, error: "Unauthorized" };
    }

    // 🛑 MANDATORY: Admin-only gate enforced server-side
    if (session.user.role !== "ADMIN" && session.user.role !== "OWNER") {
      return { success: false, error: "Forbidden" };
    }

    const tenantId = session.user.tenantId;
    const db = withTenant(tenantId);

    // Parallelize Tenant Balance and Event History fetch
    // Note: while Tenant is a global table, RLS and withTenant still allow access to the active tenant.
    const [tenant, rawEvents] = await Promise.all([
      db.tenant.findUnique({
        where: { id: tenantId },
        select: { availableCredits: true },
      }),
      db.creditEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, action: true, createdAt: true },
      })
    ]);

    if (!tenant) {
      return { success: false, error: "Tenant not found" };
    }

    const recentEvents: CreditEventItem[] = rawEvents.map((e) => ({
      id: e.id,
      action: e.action,
      actionLabel: ACTION_LABELS[e.action] ?? e.action,
      createdAt: e.createdAt,
    }));

    return {
      success: true,
      data: {
        availableCredits: tenant.availableCredits,
        totalCredits: TOTAL_CREDITS_MVP,
        recentEvents,
      },
    };
  } catch (error: any) {
    console.error("[getBillingOverviewAction] Error:", error);
    return { success: false, error: "Failed to fetch billing overview" };
  }
});
