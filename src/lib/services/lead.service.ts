import { withTenant } from "@/lib/db/rls-prisma";
import { AuditService } from "./audit.service";
import { Prisma } from "@prisma/client";

export interface LeadInput {
  status?: "NEW" | "CONTACTED" | "QUALIFIED" | "UNQUALIFIED";
  source?: string;
  score?: number;
  ownerId?: string;
  contactId?: string;
}

export interface LeadFilters {
  status?: string;
  ownerId?: string;
  page?: number;
  limit?: number;
}

export class LeadService {
  static async list(tenantId: string, filters: LeadFilters = {}) {
    const { status, ownerId, page = 1, limit = 20 } = filters;
    const db = withTenant(tenantId);

    const where: Prisma.LeadWhereInput = {
      ...(status && { status: status as any }),
      ...(ownerId !== undefined && { ownerId }),
    };

    const [data, total] = await Promise.all([
      db.lead.findMany({
        where,
        include: {
          contact: true,
          owner: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.lead.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async create(tenantId: string, userId: string, data: LeadInput) {
    const db = withTenant(tenantId);
    const lead = await db.lead.create({
      data: {
        ...data,
        tenantId,
        ownerId: data.ownerId || userId,
      },
    });
    await AuditService.log(tenantId, userId, "Lead", lead.id, "CREATE", data);
    return lead;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<LeadInput>) {
    const db = withTenant(tenantId);
    const existing = await db.lead.findFirst({ where: { id } });
    if (!existing) throw new Error("Lead not found");
    const lead = await db.lead.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Lead", id, "UPDATE", data);
    return lead;
  }

  static async convertToContact(tenantId: string, userId: string, leadId: string) {
    const db = withTenant(tenantId);
    const lead = await db.lead.findFirst({
      where: { id: leadId },
      include: { contact: true },
    });
    if (!lead) throw new Error("Lead not found");

    // If lead already has a linked contact, just update the contact's lifecycle stage
    if (lead.contact) {
      await db.contact.update({
        where: { id: lead.contact.id },
        data: { lifecycleStage: "LEAD" },
      });
      await db.lead.update({
        where: { id: leadId },
        data: { status: "QUALIFIED" },
      });
      await AuditService.log(tenantId, userId, "Lead", leadId, "UPDATE", {
        action: "CONVERT_TO_CONTACT",
        contactId: lead.contact.id,
      });
      return lead.contact;
    }

    // Create a new contact from lead data
    const contact = await db.contact.create({
      data: {
        tenantId,
        firstName: "Converted",
        lastName: "Lead",
        source: lead.source || "lead",
        lifecycleStage: "LEAD",
        ownerId: lead.ownerId || userId,
        score: lead.score,
      },
    });

    await db.lead.update({
      where: { id: leadId },
      data: { status: "QUALIFIED", contactId: contact.id },
    });

    await AuditService.log(tenantId, userId, "Lead", leadId, "UPDATE", {
      action: "CONVERT_TO_CONTACT",
      contactId: contact.id,
    });

    return contact;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.lead.findFirst({ where: { id } });
    if (!existing) throw new Error("Lead not found");
    await db.lead.delete({ where: { id } });
    await AuditService.log(tenantId, userId, "Lead", id, "DELETE", {});
  }

  static async returnStagnantLeads() {
    // Background tasks that sweep across all tenants shouldn't use withTenant scope
    // Use the global prisma (via systemPrisma) intentionally
    const { systemPrisma } = await import("@/lib/db/rls-prisma");
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Any claimed lead with no updates in the last 7 days gets unassigned.
    const stagnantLeads = await systemPrisma.lead.findMany({
      where: {
        ownerId: { not: null },
        updatedAt: { lt: sevenDaysAgo }
      },
      select: { id: true, tenantId: true, ownerId: true }
    });

    if (stagnantLeads.length === 0) return 0;

    const updateResult = await systemPrisma.lead.updateMany({
      where: { id: { in: stagnantLeads.map(l => l.id) } },
      data: { ownerId: null }
    });

    // We use a system-level audit entry
    const systemUserId = "SYSTEM_WORKER";
    for (const lead of stagnantLeads) {
      await AuditService.log(lead.tenantId, systemUserId, "Lead", lead.id, "UPDATE", {
        action: "RETURN_STAGNANT_LEAD",
        previousOwnerId: lead.ownerId
      }).catch(console.error);
    }

    return updateResult.count;
  }
}
