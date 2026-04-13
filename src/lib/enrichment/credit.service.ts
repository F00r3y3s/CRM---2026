import { prisma } from "@/lib/db/prisma";

export class CreditService {
  /**
   * Records API usage for an enrichment provider
   */
  static async recordUsage(
    tenantId: string,
    provider: string,
    creditsUsed: number,
    operation: string,
    costUsd: number = 0,
    entityType?: string,
    entityId?: string
  ) {
    if (creditsUsed <= 0) return;
    
    return prisma.apiCreditUsage.create({
      data: {
        tenantId,
        provider,
        creditsUsed,
        operation,
        costUsd,
        entityType,
        entityId,
      },
    });
  }

  /**
   * Checks if the tenant has enough budget remaining for the provider this month
   */
  static async checkBudget(tenantId: string, provider: string, estimatedCredits: number): Promise<boolean> {
    const budget = await prisma.apiCreditBudget.findFirst({
      where: { tenantId, provider, isActive: true },
    });

    if (!budget) {
      return true; // No budget limit configured, allow request
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const usageResult = await prisma.apiCreditUsage.aggregate({
      _sum: {
        creditsUsed: true,
      },
      where: {
        tenantId,
        provider,
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    const currentUsage = usageResult._sum.creditsUsed || 0;
    
    // In a real implementation, we might check:
    // const alertThreshold = budget.monthlyLimit * (budget.alertThresholdPct / 100);
    // if (currentUsage > alertThreshold && (currentUsage - estimatedCredits) <= alertThreshold) {
    //   // Trigger alert webhook/email
    // }

    return (currentUsage + estimatedCredits) <= budget.monthlyLimit;
  }
}
