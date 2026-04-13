import { withTenant } from "@/lib/db/rls-prisma";
import { CompanyInput } from "@/lib/validations/company";
import { AuditService } from "./audit.service";
import { Prisma } from "@prisma/client";

export interface CompanyFilters {
  search?: string;
  industry?: string;
  page?: number;
  limit?: number;
}

export class CompanyService {
  static async list(tenantId: string, filters: CompanyFilters = {}) {
    const { search, industry, page = 1, limit = 20 } = filters;
    const db = withTenant(tenantId);

    const where: Prisma.CompanyWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { domain: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(industry && { industry }),
    };

    const [data, total] = await Promise.all([
      db.company.findMany({
        where,
        include: {
          _count: { select: { contacts: { where: { isDeleted: false } }, deals: { where: { isDeleted: false } } } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.company.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async getById(tenantId: string, id: string) {
    const db = withTenant(tenantId);
    return db.company.findFirst({
      where: { id, isDeleted: false },
      include: {
        contacts: { where: { isDeleted: false }, include: { owner: true } },
        deals: { where: { isDeleted: false }, include: { stage: true, owner: true } },
        activities: { orderBy: { date: "desc" }, take: 20, include: { user: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { user: true } },
      },
    });
  }

  static async create(tenantId: string, userId: string, data: CompanyInput) {
    const db = withTenant(tenantId);
    const company = await db.company.create({
      data: { ...data, tenantId },
    });
    await AuditService.log(tenantId, userId, "Company", company.id, "CREATE", data);
    return company;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<CompanyInput>) {
    const db = withTenant(tenantId);
    const existing = await db.company.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Company not found");
    const company = await db.company.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Company", id, "UPDATE", { before: existing, after: data });
    return company;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.company.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new Error("Company not found");
    await db.company.update({ where: { id }, data: { isDeleted: true } });
    await AuditService.log(tenantId, userId, "Company", id, "DELETE", {});
  }
}
