"use server";

import { auth } from "@/lib/auth";
import { withTenant } from "@/lib/db/rls-prisma";
import type { InAppNotification } from "@prisma/client";

export async function getUnreadNotificationsAction() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId || !session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const db = withTenant(session.user.tenantId);

    const notifications = await db.inAppNotification.findMany({
      where: {
        tenantId: session.user.tenantId,
        recipientId: session.user.id,
        read: false,
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return { success: true, data: notifications as InAppNotification[] };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to fetch notifications" };
  }
}

export async function markNotificationsReadAction() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId || !session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const db = withTenant(session.user.tenantId);

    await db.inAppNotification.updateMany({
      where: {
        tenantId: session.user.tenantId,
        recipientId: session.user.id,
        read: false,
      },
      data: { read: true },
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to mark notifications read" };
  }
}
