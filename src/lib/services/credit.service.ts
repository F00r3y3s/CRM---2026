import { withTenant } from "@/lib/db/rls-prisma";
import { NotificationService } from "./notification.service";

export async function alertCreditExhausted(tenantId: string): Promise<void> {
  const db = withTenant(tenantId);

  // Query all User records for the tenant with role === 'ADMIN'
  const admins = await db.user.findMany({
    where: { role: "ADMIN" },
  });

  if (admins.length === 0) return;

  // Find which admins already have an unread billing alert
  const existingAlerts = await db.inAppNotification.findMany({
    where: {
      recipientId: { in: admins.map(a => a.id) },
      type: "BILLING_ALERT",
      read: false,
    },
    select: { recipientId: true }
  });
  const alertedAdminIds = new Set(existingAlerts.map(a => a.recipientId));
  const adminsToAlert = admins.filter(a => !alertedAdminIds.has(a.id));

  if (adminsToAlert.length === 0) return;

  // Create notifications for admins who don't have one
  await NotificationService.bulkCreate(tenantId, adminsToAlert.map(a => a.id), {
    type: "BILLING_ALERT",
    message: "Credit limit reached — please upgrade your plan.",
  });
}

/**
 * Atomically decrements one credit for the given tenant and logs the action
 * as a CreditEvent for the consumption dashboard.
 *
 * @param tenantId - The tenant whose credits to decrement
 * @param action   - Human-readable action code, e.g. "ENRICHMENT_API" | "EMAIL_SEQUENCE"
 */
export async function decrementCredit(
  tenantId: string,
  action: string = "UNKNOWN"
): Promise<{ success: boolean; exhausted: boolean }> {
  const db = withTenant(tenantId);
  try {
    const result = await db.tenant.updateMany({
      where: { id: tenantId, availableCredits: { gt: 0 } },
      data: { availableCredits: { decrement: 1 } },
    });

    if (result.count === 0) {
      // Credit exhausted — trigger admin alert
      await alertCreditExhausted(tenantId);
      return { success: true, exhausted: true };
    }

    // Log the credit consumption event for the dashboard history
    await db.creditEvent.create({
      data: { tenantId, action },
    });

    return { success: true, exhausted: false };
  } catch (error) {
    console.error(`[CreditService] Failed to decrement credit for tenant ${tenantId}:`, error);
    return { success: false, exhausted: false }; // Soft abort prevents crash
  }
}
