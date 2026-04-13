import { withTenant } from "@/lib/db/rls-prisma";
import { ActivityInput } from "@/lib/validations/activity";
import { AuditService } from "./audit.service";
import { Prisma } from "@prisma/client";

export interface ActivityFilters {
  type?: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

export class ActivityService {
  static async list(tenantId: string, filters: ActivityFilters = {}) {
    const { type, contactId, companyId, dealId, userId, page = 1, limit = 20 } = filters;
    const db = withTenant(tenantId);

    const where: Prisma.ActivityWhereInput = {
      ...(type && { type: type as any }),
      ...(contactId && { contactId }),
      ...(companyId && { companyId }),
      ...(dealId && { dealId }),
      ...(userId && { userId }),
    };

    const [data, total] = await Promise.all([
      db.activity.findMany({
        where,
        include: {
          user: true,
          contact: true,
          company: true,
          deal: true,
        },
        orderBy: { date: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.activity.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async create(tenantId: string, userId: string, data: ActivityInput) {
    const db = withTenant(tenantId);
    const activity = await db.activity.create({
      data: {
        ...data,
        tenantId,
        userId,
      },
    });

    // Update lastActivityAt on linked contact
    if (data.contactId) {
      await db.contact.update({
        where: { id: data.contactId },
        data: { lastActivityAt: new Date(), lastContactedAt: new Date() },
      });
    }

    await AuditService.log(tenantId, userId, "Activity", activity.id, "CREATE", data);
    return activity;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<ActivityInput>) {
    const db = withTenant(tenantId);
    const existing = await db.activity.findFirst({ where: { id } });
    if (!existing) throw new Error("Activity not found");
    const activity = await db.activity.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Activity", id, "UPDATE", data);
    return activity;
  }

  static async getUpcomingTasks(tenantId: string, userId?: string, limit = 10) {
    const db = withTenant(tenantId);
    return db.activity.findMany({
      where: {
        type: "TASK",
        date: { gte: new Date() },
        ...(userId && { userId }),
      },
      include: { contact: true, deal: true },
      orderBy: { date: "asc" },
      take: limit,
    });
  }

  static async getOverdueTasks(tenantId: string, userId?: string, limit = 10) {
    const db = withTenant(tenantId);
    return db.activity.findMany({
      where: {
        type: "TASK",
        date: { lt: new Date() },
        ...(userId && { userId }),
      },
      include: { contact: true, deal: true },
      orderBy: { date: "asc" },
      take: limit,
    });
  }
}
