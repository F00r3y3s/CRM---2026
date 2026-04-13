import { withTenant } from "@/lib/db/rls-prisma";
import type { Task } from "@prisma/client";

export class TaskService {
  /**
   * Retrieves all tasks for a specific user within a tenant.
   * A task is included if the user is either the assignee OR the creator.
   */
  static async getMyTasks(tenantId: string, userId: string): Promise<Task[]> {
    const db = withTenant(tenantId);
    
    // RLS will enforce tenant isolation, but we explicitly pass it for clarity
    // and to satisfy the expected Prisma Client type filtering if required.
    return db.task.findMany({
      where: {
        tenantId,
        OR: [
          { assigneeId: userId },
          { createdBy: userId }
        ]
      },
      orderBy: [
        { priority: 'desc' }, // Assuming enums sort naturally or we might need explicit handling, Prisma handles enum order based on schema declaration (LOW, MEDIUM, HIGH) wait, in schema it's LOW, MEDIUM, HIGH so descending sorts High first
        { dueDate: 'asc' },
        { createdAt: 'desc' }
      ]
    });
  }

  /**
   * Retrieves tasks linked to a specific entity (Contact, Company, Deal).
   * This is used by the Timeline feed on entity detail pages.
   */
  static async getTasksByEntity(
    tenantId: string,
    entityType: string,
    entityId: string
  ): Promise<Task[]> {
    const db = withTenant(tenantId);

    return db.task.findMany({
      where: {
        tenantId,
        relatedEntityType: entityType,
        relatedEntityId: entityId
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
