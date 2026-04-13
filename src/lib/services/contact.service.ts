import { withTenant } from "@/lib/db/rls-prisma";
import { ContactInput } from "@/lib/validations/contact";
import { AuditService } from "./audit.service";
import { Prisma } from "@prisma/client";

export interface ContactFilters {
  search?: string;
  lifecycleStage?: string;
  ownerId?: string;
  source?: string;
  tagId?: string;
  page?: number;
  limit?: number;
}

export class ContactService {
  static async list(tenantId: string, filters: ContactFilters = {}) {
    const { search, lifecycleStage, ownerId, source, page = 1, limit = 20 } = filters;
    const db = withTenant(tenantId);

    const where: Prisma.ContactWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: "insensitive" as const } },
          { lastName: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(lifecycleStage && { lifecycleStage: lifecycleStage as any }),
      ...(ownerId && { ownerId }),
      ...(source && { source }),
    };

    const [data, total] = await Promise.all([
      db.contact.findMany({
        where,
        include: { company: true, owner: true },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.contact.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async getById(tenantId: string, id: string) {
    const db = withTenant(tenantId);
    return db.contact.findFirst({
      where: { id, isDeleted: false },
      include: {
        company: true,
        owner: true,
        deals: { include: { stage: true }, where: { isDeleted: false } },
        activities: { orderBy: { date: "desc" }, take: 20, include: { user: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { user: true } },
        tagAssociations: { include: { tag: true } },
      },
    });
  }

  static async create(tenantId: string, userId: string, data: ContactInput) {
    const db = withTenant(tenantId);
    const { customFields, ...rest } = data;
    const contact = await db.contact.create({
      data: {
        ...rest,
        tenantId,
        ownerId: data.ownerId || userId,
        customFields: customFields as Prisma.InputJsonValue ?? undefined,
      },
    });
    await AuditService.log(tenantId, userId, "Contact", contact.id, "CREATE", data);
    return contact;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<ContactInput>) {
    const db = withTenant(tenantId);
    const existing = await db.contact.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Contact not found");
    const { customFields, ...rest } = data;
    const contact = await db.contact.update({
      where: { id },
      data: {
        ...rest,
        ...(customFields !== undefined && { customFields: customFields as Prisma.InputJsonValue }),
      },
    });
    await AuditService.log(tenantId, userId, "Contact", id, "UPDATE", { before: existing, after: data });
    return contact;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.contact.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Contact not found");
    await db.contact.update({ where: { id }, data: { isDeleted: true } });
    await AuditService.log(tenantId, userId, "Contact", id, "DELETE", {});
  }
}
