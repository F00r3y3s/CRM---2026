"use server";

import { NoteService } from "@/lib/services/note.service";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { withTenant } from "@/lib/db/rls-prisma";
import { notificationQueue } from "@/lib/queue/notification.queue";
import { NotificationService } from "@/lib/services/notification.service";
import { extractMentionedUserIds } from "@/lib/utils/mentions";

export async function createNote(data: {
  body: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
}) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const note = await NoteService.create(session.user.tenantId, session.user.id, data);

  const mentionedIds = extractMentionedUserIds(data.body);
  if (mentionedIds.length > 0) {
    const entityType = data.contactId ? "Contact" : data.companyId ? "Company" : data.dealId ? "Deal" : "Unknown";
    const entityId = data.contactId || data.companyId || data.dealId || "";
    
    for (const userId of mentionedIds) {
      if (userId === session.user.id) continue;

      await NotificationService.create(session.user.tenantId, {
        recipientId: userId,
        senderId: session.user.id,
        type: "MENTION",
        message: `${session.user.name || "A teammate"} mentioned you in a note.`,
        relatedEntityType: entityType !== "Unknown" ? entityType : undefined,
        relatedEntityId: entityId !== "" ? entityId : undefined,
        enqueueEmail: true,
        emailData: {
          mentionedBy: session.user.name || "A teammate",
          entityType,
          entityId,
          notePreview: data.body.replace(/<[^>]*>?/gm, '').substring(0, 200),
        }
      });
    }
  }

  if (data.contactId) revalidatePath(`/contacts/${data.contactId}`);
  if (data.companyId) revalidatePath(`/companies/${data.companyId}`);
  if (data.dealId) revalidatePath(`/deals/${data.dealId}`);

  return note;
}

export async function deleteNote(id: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await NoteService.delete(session.user.tenantId, session.user.id, id);
}
