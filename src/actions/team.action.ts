"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { systemPrisma } from "@/lib/db/rls-prisma";
import { hasPermission } from "@/lib/rbac";
import { UserRole } from "@prisma/client";

// Assignable roles via invite — OWNER is never assignable
const ASSIGNABLE_ROLES = [UserRole.ADMIN, UserRole.MANAGER, UserRole.REP] as const;
type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

const inviteSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(["ADMIN", "MANAGER", "REP"]),
});

/**
 * Invite a new user into the workspace.
 * Only callers with the `team:manage` permission may invoke this.
 */
export async function inviteUserAction(
  data: { email: string; name: string; role: string },
  tenantId: string,
  callerRole: string
) {
  try {
    if (!hasPermission(callerRole, "team:manage")) {
      return { success: false, error: "You do not have permission to invite users." };
    }

    if (!tenantId) {
      return { success: false, error: "Tenant context is required." };
    }

    const parsed = inviteSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const { email, name, role } = parsed.data;

    // Email uniqueness is global in the User table
    const existing = await systemPrisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "A user with this email already exists." };
    }

    // TODO: send invite email with a magic link instead of a temp password
    const tempPassword = "ChangeMe123!";
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const newUser = await systemPrisma.user.create({
      data: {
        email,
        name,
        hashedPassword,
        role: role as AssignableRole,
        tenantId,
        isActive: true,
      },
    });

    return {
      success: true,
      data: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role },
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to invite user." };
  }
}

const updateRoleSchema = z.object({
  targetUserId: z.string().min(1),
  newRole: z.enum(["ADMIN", "MANAGER", "REP"]),
});

/**
 * Update a team member's role.
 */
export async function updateUserRoleAction(
  targetUserId: string,
  newRole: string,
  callerTenantId: string,
  callerRole: string,
  callerUserId: string
) {
  try {
    if (!hasPermission(callerRole, "team:manage")) {
      return { success: false, error: "You do not have permission to change roles." };
    }

    const parsed = updateRoleSchema.safeParse({ targetUserId, newRole });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    // Self-demotion guard: An admin shouldn't be able to lock themselves out
    if (targetUserId === callerUserId) {
      return { success: false, error: "You cannot change your own role. Contact another admin or the owner." };
    }

    // Verify the target user belongs to the same tenant (cross-tenant guard)
    const targetUser = await systemPrisma.user.findUnique({
      where: { id: targetUserId },
      select: { tenantId: true, role: true },
    });

    if (!targetUser) {
      return { success: false, error: "User not found." };
    }

    if (targetUser.tenantId !== callerTenantId) {
      return { success: false, error: "Cannot modify a user from a different workspace." };
    }

    // Prevent demoting / modifying the OWNER role
    if (targetUser.role === UserRole.OWNER) {
      return { success: false, error: "The workspace Owner role cannot be changed." };
    }

    const updated = await systemPrisma.user.update({
      where: { id: targetUserId },
      data: { role: parsed.data.newRole as AssignableRole },
    });

    return { success: true, data: { id: updated.id, role: updated.role } };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update role." };
  }
}
