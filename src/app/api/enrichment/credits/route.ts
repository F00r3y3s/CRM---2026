import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { ApiCreditBudget } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const db = withTenant(session.user.tenantId);

    const budgets = await db.apiCreditBudget.findMany({
      where: {
        isActive: true,
      },
    });

    const usages = await db.apiCreditUsage.groupBy({
      by: ["provider"],
      where: {
        createdAt: {
          gte: startOfMonth,
        },
      },
      _sum: {
        creditsUsed: true,
      },
    });

    // Merge budgets with current usage
    const summary = budgets.map((budget: ApiCreditBudget) => {
      const usageRecord = usages.find((u: any) => u.provider === budget.provider);
      const used = usageRecord?._sum.creditsUsed || 0;
      return {
        provider: budget.provider,
        monthlyLimit: budget.monthlyLimit,
        creditsUsed: used,
        remaining: budget.monthlyLimit - used,
        alertThresholdPct: budget.alertThresholdPct,
      };
    });

    return NextResponse.json({ success: true, summary });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
