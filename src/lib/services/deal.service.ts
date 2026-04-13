import { withTenant } from "@/lib/db/rls-prisma";
import { DealInput } from "@/lib/validations/deal";
import { AuditService } from "./audit.service";
import { Prisma } from "@prisma/client";

export interface DealFilters {
  pipelineId?: string;
  stageId?: string;
  ownerId?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export class DealService {
  static async list(tenantId: string, filters: DealFilters = {}) {
    const { pipelineId, stageId, ownerId, status, search, page = 1, limit = 50 } = filters;
    const db = withTenant(tenantId);

    const where: Prisma.DealWhereInput = {
      isDeleted: false,
      ...(pipelineId && { pipelineId }),
      ...(stageId && { stageId }),
      ...(ownerId && { ownerId }),
      ...(status && { status: status as any }),
      ...(search && {
        title: { contains: search, mode: "insensitive" as const },
      }),
    };

    const [data, total] = await Promise.all([
      db.deal.findMany({
        where,
        include: {
          company: true,
          contact: true,
          owner: true,
          stage: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.deal.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async getById(tenantId: string, id: string) {
    const db = withTenant(tenantId);
    return db.deal.findFirst({
      where: { id, isDeleted: false },
      include: {
        company: true,
        contact: true,
        owner: true,
        stage: true,
        pipeline: { include: { stages: { orderBy: { sortOrder: "asc" } } } },
        activities: { orderBy: { date: "desc" }, take: 20, include: { user: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { user: true } },
        tagAssociations: { include: { tag: true } },
      },
    });
  }

  static async create(tenantId: string, userId: string, data: DealInput) {
    const db = withTenant(tenantId);
    const deal = await db.deal.create({
      data: { ...data, tenantId, ownerId: data.ownerId || userId },
    });
    await AuditService.log(tenantId, userId, "Deal", deal.id, "CREATE", data);
    return deal;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<DealInput>) {
    const db = withTenant(tenantId);
    const existing = await db.deal.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Deal not found");
    const deal = await db.deal.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Deal", id, "UPDATE", { before: existing, after: data });
    return deal;
  }

  static async moveDeal(tenantId: string, userId: string, id: string, stageId: string) {
    const db = withTenant(tenantId);
    const existing = await db.deal.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Deal not found");
    const deal = await db.deal.update({ where: { id }, data: { stageId } });
    await AuditService.log(tenantId, userId, "Deal", id, "UPDATE", { previousStageId: existing.stageId, newStageId: stageId });
    return deal;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.deal.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Deal not found");
    await db.deal.update({ where: { id }, data: { isDeleted: true } });
    await AuditService.log(tenantId, userId, "Deal", id, "DELETE", {});
  }
}
