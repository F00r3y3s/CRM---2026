import { withTenant } from "@/lib/db/rls-prisma";
import { enrichmentQueue } from "@/lib/queue/enrichment.queue";
import { JobStatus, EnrichmentStatus } from "@prisma/client";

export class EnrichmentService {
  /**
   * Triggers an enrichment workflow for a single contact.
   */
  static async enrichContact(tenantId: string, contactId: string, priority = 2) {
    const db = withTenant(tenantId);
    const contact = await db.contact.findFirst({
      where: { id: contactId },
      include: { company: true },
    });
    
    if (!contact) throw new Error("Contact not found");

    const jobRecord = await db.enrichmentJob.create({
      data: {
        tenantId,
        entityType: "Contact",
        entityId: contactId,
        status: JobStatus.PENDING,
        priority
      }
    });

    await db.contact.update({
      where: { id: contactId },
      data: { enrichmentStatus: EnrichmentStatus.PENDING }
    });

    await enrichmentQueue.add("ENRICH_CONTACT", {
      jobId: jobRecord.id,
      tenantId,
      contactId,
      input: {
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email || undefined,
        linkedinUrl: contact.linkedinUrl || undefined,
        companyName: contact.company?.name || undefined,
      }
    }, { priority });

    return jobRecord;
  }

  /**
   * Triggers an enrichment workflow for a single company.
   */
  static async enrichCompany(tenantId: string, companyId: string, priority = 2) {
    const db = withTenant(tenantId);
    const company = await db.company.findFirst({
      where: { id: companyId },
    });
    
    if (!company) throw new Error("Company not found");

    const jobRecord = await db.enrichmentJob.create({
      data: {
        tenantId,
        entityType: "Company",
        entityId: companyId,
        status: JobStatus.PENDING,
        priority
      }
    });

    await db.company.update({
      where: { id: companyId },
      data: { enrichmentStatus: EnrichmentStatus.PENDING }
    });

    await enrichmentQueue.add("ENRICH_COMPANY", {
      jobId: jobRecord.id,
      tenantId,
      companyId,
      input: {
        companyName: company.name,
        companyDomain: company.domain || undefined,
      }
    }, { priority });

    return jobRecord;
  }

  /**
   * Bulk enriches multiple contacts
   */
  static async bulkEnrichContacts(tenantId: string, contactIds: string[], priority = 3) {
    const jobs = [];
    for (const id of contactIds) {
      jobs.push(await this.enrichContact(tenantId, id, priority));
    }
    return jobs;
  }

  static async getEnrichmentStatus(tenantId: string, jobId: string) {
    const db = withTenant(tenantId);
    return db.enrichmentJob.findFirst({
      where: { id: jobId },
    });
  }
}
