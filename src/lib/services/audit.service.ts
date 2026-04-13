import { withTenant } from "@/lib/db/rls-prisma";
import { Prisma } from "@prisma/client";

export class AuditService {
  static async log(
    tenantId: string,
    userId: string,
    entityType: string,
    entityId: string,
    action: "CREATE" | "UPDATE" | "DELETE",
    changes: unknown
  ) {
    const db = withTenant(tenantId);
    return db.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType,
        entityId,
        action,
        changes: changes as Prisma.InputJsonValue,
      },
    });
  }
}
