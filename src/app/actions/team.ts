"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { checkPermission } from "@/lib/rbac";

export async function inviteUser(data: { name: string; email: string; role: string }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  
  checkPermission(session.user.role, "team:manage");
  const db = withTenant(session.user.tenantId);

  // In a real system, you would send an invite email with a token.
  // Here we just create the user directly for simplicity.
  const hashedPassword = await bcrypt.hash("password123", 10);

  const user = await db.user.create({
    data: {
      tenantId: session.user.tenantId,
      name: data.name,
      email: data.email,
      hashedPassword: hashedPassword,
      role: data.role as any,
    },
  });

  revalidatePath("/settings/team");
  return user;
}

export async function updateUserRole(userId: string, targetRole: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  
  checkPermission(session.user.role, "team:manage");
  const db = withTenant(session.user.tenantId);

  const user = await db.user.update({
    where: { id: userId, tenantId: session.user.tenantId },
    data: { role: targetRole as any },
  });

  revalidatePath("/settings/team");
  return user;
}
