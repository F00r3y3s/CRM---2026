import { withTenant } from "@/lib/db/rls-prisma";
import { notificationQueue } from "@/lib/queue/notification.queue";

export type NotificationType = "MENTION" | "BILLING_ALERT" | "TASK_ASSIGNED" | "SEQUENCE_ALERT";

export class NotificationService {
  /**
   * Creates an in-app notification and optionally enqueues a background job (e.g. for email).
   */
  static async create(
    tenantId: string,
    params: {
      recipientId: string;
      senderId?: string;
      type: NotificationType;
      message: string;
      relatedEntityType?: string;
      relatedEntityId?: string;
      enqueueEmail?: boolean;
      emailData?: any;
    }
  ) {
    const db = withTenant(tenantId);

    const notification = await db.inAppNotification.create({
      data: {
        tenantId,
        recipientId: params.recipientId,
        senderId: params.senderId || null,
        type: params.type,
        message: params.message,
        read: false,
        relatedEntityType: params.relatedEntityType || null,
        relatedEntityId: params.relatedEntityId || null,
      },
    });

    if (params.enqueueEmail && params.emailData) {
      try {
        await notificationQueue.add(
          params.type === "MENTION" ? "send-mention-email" : "send-notification-email",
          {
            tenantId,
            recipientId: params.recipientId,
            ...params.emailData,
          }
        );
      } catch (error) {
        console.error("[NotificationService] Failed to enqueue notification email:", error);
      }
    }

    return notification;
  }

  /**
   * Bulk creates notifications for multiple recipients.
   */
  static async bulkCreate(
    tenantId: string,
    recipients: string[],
    params: {
      type: NotificationType;
      message: string;
      senderId?: string;
    }
  ) {
    const db = withTenant(tenantId);

    return db.inAppNotification.createMany({
      data: recipients.map((id) => ({
        tenantId,
        recipientId: id,
        senderId: params.senderId || null,
        type: params.type,
        message: params.message,
        read: false,
      })),
    });
  }
}
