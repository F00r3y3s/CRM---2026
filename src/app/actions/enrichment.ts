"use server";
import { EnrichmentService } from "@/lib/services/enrichment.service";
import { revalidatePath } from "next/cache";

export async function enrichContactAction(tenantId: string, contactId: string) {
  try {
    const job = await EnrichmentService.enrichContact(tenantId, contactId);
    revalidatePath(`/contacts/${contactId}`);
    revalidatePath(`/contacts`);
    return { success: true, jobId: job.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function enrichCompanyAction(tenantId: string, companyId: string) {
  try {
    const job = await EnrichmentService.enrichCompany(tenantId, companyId);
    revalidatePath(`/companies/${companyId}`);
    revalidatePath(`/companies`);
    return { success: true, jobId: job.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function bulkEnrichContactsAction(tenantId: string, contactIds: string[]) {
  try {
    const jobs = await EnrichmentService.bulkEnrichContacts(tenantId, contactIds);
    revalidatePath(`/contacts`);
    return { success: true, count: jobs.length };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function saveProviderBudgetAction(provider: string, limit: number) {
  try {
    const { auth } = await import("@/lib/auth");
    const session = await auth();
    if (!session?.user?.tenantId) throw new Error("Unauthorized");

    const { withTenant } = await import("@/lib/db/rls-prisma");
    const db = withTenant(session.user.tenantId);

    // Monthly limit tracking
    const existing = await db.apiCreditBudget.findFirst({
      where: { provider }
    });

    if (existing) {
      await db.apiCreditBudget.update({
        where: { id: existing.id },
        data: { monthlyLimit: limit }
      });
    } else {
      await db.apiCreditBudget.create({
        data: {
          tenantId: session.user.tenantId,
          provider,
          monthlyLimit: limit,
          alertThresholdPct: 80,
          isActive: true
        }
      });
    }

    revalidatePath("/settings/enrichment");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
