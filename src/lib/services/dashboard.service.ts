import { withTenant } from "@/lib/db/rls-prisma";

export class DashboardService {
  static async getMetrics(tenantId: string) {
    const db = withTenant(tenantId);
    const [contactsCount, companiesCount, openDealsCount, dealsTotal, activitiesToday] = await Promise.all([
      db.contact.count({ where: { isDeleted: false } }),
      db.company.count({ where: { isDeleted: false } }),
      db.deal.count({ where: { isDeleted: false, status: "OPEN" } }),
      db.deal.aggregate({
        where: { isDeleted: false, status: "OPEN" },
        _sum: { value: true },
      }),
      db.activity.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
    ]);

    return {
      contacts: contactsCount,
      companies: companiesCount,
      openDeals: openDealsCount,
      pipelineValue: dealsTotal._sum.value || 0,
      activitiesToday,
    };
  }

  static async getPipelineOverview(tenantId: string, pipelineId?: string) {
    const db = withTenant(tenantId);
    const pipeline = pipelineId
      ? await db.pipeline.findFirst({ where: { id: pipelineId }, include: { stages: { orderBy: { sortOrder: "asc" } } } })
      : await db.pipeline.findFirst({ where: { isDefault: true }, include: { stages: { orderBy: { sortOrder: "asc" } } } })
      || await db.pipeline.findFirst({ include: { stages: { orderBy: { sortOrder: "asc" } } } });

    if (!pipeline) return [];

    const stageData = await Promise.all(
      pipeline.stages.map(async (stage) => {
        const [count, sum] = await Promise.all([
          db.deal.count({ where: { stageId: stage.id, isDeleted: false, status: "OPEN" } }),
          db.deal.aggregate({ where: { stageId: stage.id, isDeleted: false, status: "OPEN" }, _sum: { value: true } }),
        ]);
        return {
          stage: stage.name,
          count,
          value: sum._sum.value || 0,
          color: stage.color || "#6b7280",
        };
      })
    );

    return stageData;
  }

  static async getRecentActivities(tenantId: string, limit = 10) {
    const db = withTenant(tenantId);
    return db.activity.findMany({
      include: {
        user: true,
        contact: true,
        deal: true,
      },
      orderBy: { date: "desc" },
      take: limit,
    });
  }

  static async getRecentContacts(tenantId: string, limit = 5) {
    const db = withTenant(tenantId);
    return db.contact.findMany({
      where: { isDeleted: false },
      include: { company: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
