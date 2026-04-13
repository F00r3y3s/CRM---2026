"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { revalidatePath } from "next/cache";
import type { TaskPriority, TaskStatus } from "@prisma/client";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  assigneeId: z.string().optional().nullable(),
  relatedEntityType: z.enum(["Contact", "Company", "Deal"]).optional().nullable(),
  relatedEntityId: z.string().optional().nullable(),
});

type CreateTaskInput = z.infer<typeof createTaskSchema>;

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export async function createTaskAction(data: CreateTaskInput) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId || !session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = createTaskSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const input = parsed.data;
    const db = withTenant(session.user.tenantId);

    const task = await db.task.create({
      data: {
        tenantId: session.user.tenantId,
        createdBy: session.user.id,
        title: input.title,
        description: input.description,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        priority: input.priority as TaskPriority,
        status: input.status as TaskStatus,
        assigneeId: input.assigneeId,
        relatedEntityType: input.relatedEntityType,
        relatedEntityId: input.relatedEntityId,
      },
    });

    revalidatePath("/(dashboard)/tasks", "layout");
    
    // Also revalidate the entity page if linked
    if (input.relatedEntityType && input.relatedEntityId) {
      const typeLower = input.relatedEntityType.toLowerCase() + "s"; // deals, contacts, companies
      revalidatePath(`/(dashboard)/${typeLower}/${input.relatedEntityId}`, "page");
    }

    return { success: true, data: task };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create task" };
  }
}

export async function updateTaskStatusAction(taskId: string, status: TaskStatus) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    const db = withTenant(session.user.tenantId);
    
    // Get task first to know if we need to revalidate related entity
    const existing = await db.task.findUnique({
      where: { id: taskId, tenantId: session.user.tenantId }
    });

    if (!existing) return { success: false, error: "Task not found" };

    const updated = await db.task.update({
      where: { id: taskId },
      data: { status },
    });

    revalidatePath("/(dashboard)/tasks", "layout");
    if (existing.relatedEntityType && existing.relatedEntityId) {
      const typeLower = existing.relatedEntityType.toLowerCase() + "s";
      revalidatePath(`/(dashboard)/${typeLower}/${existing.relatedEntityId}`, "page");
    }

    return { success: true, data: updated };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update task status" };
  }
}

export async function updateTaskTitleAction(taskId: string, title: string) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    const trimmed = title.trim();
    if (!trimmed) return { success: false, error: "Title cannot be empty" };

    const db = withTenant(session.user.tenantId);

    const existing = await db.task.findUnique({
      where: { id: taskId, tenantId: session.user.tenantId }
    });
    if (!existing) return { success: false, error: "Task not found" };

    const updated = await db.task.update({
      where: { id: taskId },
      data: { title: trimmed },
    });

    revalidatePath("/(dashboard)/tasks", "layout");
    return { success: true, data: updated };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update task title" };
  }
}


export async function deleteTaskAction(taskId: string) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    const db = withTenant(session.user.tenantId);
    
    const existing = await db.task.findUnique({
      where: { id: taskId, tenantId: session.user.tenantId }
    });

    if (!existing) return { success: false, error: "Task not found" };

    await db.task.delete({
      where: { id: taskId },
    });

    revalidatePath("/(dashboard)/tasks", "layout");
    if (existing.relatedEntityType && existing.relatedEntityId) {
      const typeLower = existing.relatedEntityType.toLowerCase() + "s";
      revalidatePath(`/(dashboard)/${typeLower}/${existing.relatedEntityId}`, "page");
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete task" };
  }
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export async function searchEntitiesAction(query: string) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) return { success: false, error: "Unauthorized" };

    if (!query || query.length < 2) {
      return { success: true, data: [] };
    }

    const db = withTenant(session.user.tenantId);

    const [contacts, companies, deals] = await Promise.all([
      db.contact.findMany({ 
        where: { 
          tenantId: session.user.tenantId,
          OR: [
            { firstName: { contains: query, mode: "insensitive" } },
            { lastName: { contains: query, mode: "insensitive" } },
          ]
        }, 
        take: 5 
      }),
      db.company.findMany({ 
        where: { tenantId: session.user.tenantId, name: { contains: query, mode: "insensitive" } }, 
        take: 5 
      }),
      db.deal.findMany({ 
        where: { tenantId: session.user.tenantId, title: { contains: query, mode: "insensitive" } }, 
        take: 5 
      }),
    ]);

    return {
      success: true,
      data: [
        ...contacts.map(c => ({ id: c.id, name: `${c.firstName} ${c.lastName}`.trim(), type: "Contact" })),
        ...companies.map(c => ({ id: c.id, name: c.name, type: "Company" })),
        ...deals.map(d => ({ id: d.id, name: d.title, type: "Deal" })),
      ],
    };
  } catch (error: any) {
    return { success: false, error: "Failed to search entities" };
  }
}
