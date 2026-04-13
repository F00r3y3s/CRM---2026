import { withTenant } from "@/lib/db/rls-prisma";
import { AuditService } from "./audit.service";

export interface PipelineInput {
  name: string;
  isDefault?: boolean;
}

export interface StageInput {
  name: string;
  probability: number;
  sortOrder: number;
  color?: string;
}

export class PipelineService {
  static async list(tenantId: string) {
    const db = withTenant(tenantId);
    return db.pipeline.findMany({
      include: {
        stages: { orderBy: { sortOrder: "asc" } },
        _count: { select: { deals: { where: { isDeleted: false } } } },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  static async getById(tenantId: string, id: string) {
    const db = withTenant(tenantId);
    return db.pipeline.findFirst({
      where: { id },
      include: {
        stages: { orderBy: { sortOrder: "asc" } },
      },
    });
  }

  static async create(tenantId: string, userId: string, data: PipelineInput, stages: StageInput[]) {
    const db = withTenant(tenantId);
    const pipeline = await db.pipeline.create({
      data: {
        ...data,
        tenantId,
        stages: {
          create: stages.map((s, i) => ({ ...s, tenantId, sortOrder: i })),
        },
      },
      include: { stages: true },
    });
    await AuditService.log(tenantId, userId, "Pipeline", pipeline.id, "CREATE", { ...data, stages });
    return pipeline;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<PipelineInput>) {
    const db = withTenant(tenantId);
    const existing = await db.pipeline.findFirst({ where: { id } });
    if (!existing) throw new Error("Pipeline not found");
    const pipeline = await db.pipeline.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Pipeline", id, "UPDATE", data);
    return pipeline;
  }

  static async addStage(tenantId: string, userId: string, pipelineId: string, data: StageInput) {
    const db = withTenant(tenantId);
    const pipeline = await db.pipeline.findFirst({ where: { id: pipelineId } });
    if (!pipeline) throw new Error("Pipeline not found");
    const stage = await db.pipelineStage.create({
      data: { ...data, tenantId, pipelineId },
    });
    await AuditService.log(tenantId, userId, "PipelineStage", stage.id, "CREATE", data);
    return stage;
  }

  static async updateStage(tenantId: string, userId: string, stageId: string, data: Partial<StageInput>) {
    const db = withTenant(tenantId);
    const stage = await db.pipelineStage.update({
      where: { id: stageId },
      data,
    });
    await AuditService.log(tenantId, userId, "PipelineStage", stageId, "UPDATE", data);
    return stage;
  }

  static async deleteStage(tenantId: string, userId: string, stageId: string) {
    const db = withTenant(tenantId);
    // Check if any deals are in this stage
    const dealCount = await db.deal.count({ where: { stageId, isDeleted: false } });
    if (dealCount > 0) throw new Error("Cannot delete stage with active deals");
    await db.pipelineStage.delete({ where: { id: stageId } });
    await AuditService.log(tenantId, userId, "PipelineStage", stageId, "DELETE", {});
  }

  static async reorderStages(tenantId: string, userId: string, pipelineId: string, stageIds: string[]) {
    const db = withTenant(tenantId);
    const updates = stageIds.map((id, index) =>
      db.pipelineStage.update({ where: { id }, data: { sortOrder: index } })
    );
    await db.$transaction(updates);
    await AuditService.log(tenantId, userId, "Pipeline", pipelineId, "UPDATE", { reorder: stageIds });
  }
}
