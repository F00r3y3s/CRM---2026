"use server";

import { z } from "zod";
import { UserRole } from "@prisma/client";
import { systemPrisma } from "@/lib/db/rls-prisma";

const createWorkspaceSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
});

export async function createWorkspaceAction(
  data: { companyName: string },
  userId: string
) {
  try {
    if (!userId) {
      return { success: false, error: "User context is required" };
    }

    const parsed = createWorkspaceSchema.safeParse(data);
    if (!parsed.success) {
      // Use .issues instead of .errors for better compatibility
      return { success: false, error: parsed.error.issues[0].message };
    }

    // Since the user is signing up their own new workspace and doesn't have a tenant yet,
    // we strictly use `systemPrisma` here. We wrap it in a transaction so if the Tenant
    // creation succeeds but the User update fails, it rolls back gracefully.
    const result = await systemPrisma.$transaction(async (tx) => {
      const newTenant = await tx.tenant.create({
        data: { name: parsed.data.companyName },
      });

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          tenantId: newTenant.id,
          role: UserRole.ADMIN,
        },
      });

      return { tenant: newTenant, user: updatedUser };
    });

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to create workspace" };
  }
}
