"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";

export async function getTeammatesAction(query: string) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId || !session?.user?.id) {
      return [];
    }

    const db = withTenant(session.user.tenantId);
    
    // In PostgreSQL, searching ignoring case can use mode: "insensitive"
    // Also exclude the currently logged in user
    const users = await db.user.findMany({
      where: {
        tenantId: session.user.tenantId,
        id: { not: session.user.id },
        name: { contains: query, mode: "insensitive" }
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      take: 8,
    });

    return users.map(user => ({
      id: user.id,
      name: user.name || "Unknown",
      email: user.email || "",
    }));
  } catch (error) {
    console.error("Failed to get teammates:", error);
    return [];
  }
}
