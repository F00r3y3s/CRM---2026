import { withTenant } from "@/lib/db/rls-prisma";
import { AuditService } from "./audit.service";

export interface TagInput {
  name: string;
  color?: string;
}

export class TagService {
  static async list(tenantId: string) {
    const db = withTenant(tenantId);
    return db.tag.findMany({
      include: {
        _count: { select: { associations: true } },
      },
      orderBy: { name: "asc" },
    });
  }

  static async create(tenantId: string, userId: string, data: TagInput) {
    const db = withTenant(tenantId);
    const tag = await db.tag.create({
      data: { ...data, tenantId },
    });
    await AuditService.log(tenantId, userId, "Tag", tag.id, "CREATE", data);
    return tag;
  }

  static async update(tenantId: string, userId: string, id: string, data: Partial<TagInput>) {
    const db = withTenant(tenantId);
    const existing = await db.tag.findFirst({ where: { id } });
    if (!existing) throw new Error("Tag not found");
    const tag = await db.tag.update({ where: { id }, data });
    await AuditService.log(tenantId, userId, "Tag", id, "UPDATE", data);
    return tag;
  }

  static async delete(tenantId: string, userId: string, id: string) {
    const db = withTenant(tenantId);
    const existing = await db.tag.findFirst({ where: { id } });
    if (!existing) throw new Error("Tag not found");
    // Delete associations first
    await db.tagAssociation.deleteMany({ where: { tagId: id } });
    await db.tag.delete({ where: { id } });
    await AuditService.log(tenantId, userId, "Tag", id, "DELETE", {});
  }

  static async addAssociation(tenantId: string, userId: string, tagId: string, entityType: string, entityId: string) {
    const db = withTenant(tenantId);
    // Check if association already exists
    const existing = await db.tagAssociation.findFirst({
      where: { tagId, entityType, entityId },
    });
    if (existing) return existing;

    const association = await db.tagAssociation.create({
      data: { tenantId, tagId, entityType, entityId },
      include: { tag: true },
    });
    await AuditService.log(tenantId, userId, "TagAssociation", association.id, "CREATE", { tagId, entityType, entityId });
    return association;
  }

  static async removeAssociation(tenantId: string, userId: string, tagId: string, entityType: string, entityId: string) {
    const db = withTenant(tenantId);
    const association = await db.tagAssociation.findFirst({
      where: { tagId, entityType, entityId },
    });
    if (!association) return;
    await db.tagAssociation.delete({ where: { id: association.id } });
    await AuditService.log(tenantId, userId, "TagAssociation", association.id, "DELETE", { tagId, entityType, entityId });
  }

  static async getEntityTags(tenantId: string, entityType: string, entityId: string) {
    const db = withTenant(tenantId);
    const associations = await db.tagAssociation.findMany({
      where: { entityType, entityId },
      include: { tag: true },
    });
    return associations.map((a) => a.tag);
  }
}
