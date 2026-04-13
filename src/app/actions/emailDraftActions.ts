"use server";

import { withTenant } from "@/lib/db/rls-prisma";
import { auth } from "@/lib/auth";
import { checkPermission } from "@/lib/rbac";
import { emailDispatchQueue } from "@/lib/queue/email-dispatch-queue";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const CreateDraftSchema = z.object({
  toEmail: z.string().email(),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Body is required"),
  contactId: z.string().optional(),
  dealId: z.string().optional(),
  accountId: z.string().optional(),
});

export async function createEmailDraftAction(input: z.infer<typeof CreateDraftSchema>) {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };
  checkPermission(session.user.role, "email:draft");

  const parsed = CreateDraftSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid fields" };

  const db = withTenant(session.user.tenantId);
  const draft = await db.emailDraft.create({
    data: {
      tenantId: session.user.tenantId,
      authorId: session.user.id,
      status: "DRAFT",
      ...parsed.data,
    },
  });

  revalidatePath("/email/drafts");
  return { success: true, data: draft };
}

export async function submitDraftForApprovalAction(draftId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };
  checkPermission(session.user.role, "email:draft");

  const db = withTenant(session.user.tenantId);
  const draft = await db.emailDraft.findUnique({ where: { id: draftId } });
  if (!draft) return { error: "Draft not found" };
  if (draft.authorId !== session.user.id) return { error: "Forbidden" };
  if (draft.status !== "DRAFT") return { error: "Can only submit drafts in DRAFT status" };

  const updated = await db.emailDraft.update({
    where: { id: draftId },
    data: {
      status: "PENDING_REVIEW",
      submittedAt: new Date(),
    },
  });

  await db.auditLog.create({
    data: {
      tenantId: session.user.tenantId,
      userId: session.user.id,
      entityType: "EmailDraft",
      entityId: draftId,
      action: "SUBMITTED_FOR_APPROVAL",
      changes: { subject: draft.subject, toEmail: draft.toEmail },
    },
  });

  const managers = await db.user.findMany({
    where: { role: { in: ["MANAGER", "ADMIN", "OWNER"] } },
    select: { id: true },
  });

  if (managers.length > 0) {
    await db.inAppNotification.createMany({
      data: managers.map((m) => ({
        tenantId: session.user.tenantId!, // guaranteed by auth check
        recipientId: m.id,
        senderId: session.user.id,
        type: "DRAFT_PENDING_REVIEW",
        message: `New draft submitted for approval: ${draft.subject}`,
        relatedEntityType: "EmailDraft",
        relatedEntityId: draftId,
      })),
    });
  }

  revalidatePath("/email/drafts");
  return { success: true, data: updated };
}

export async function approveDraftAction(draftId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };
  checkPermission(session.user.role, "email:approve");

  const db = withTenant(session.user.tenantId);
  const draft = await db.emailDraft.findUnique({ where: { id: draftId } });
  if (!draft) return { error: "Draft not found" };
  if (draft.status !== "PENDING_REVIEW") return { error: "Can only approve drafts in PENDING_REVIEW status" };

  const updated = await db.emailDraft.update({
    where: { id: draftId },
    data: {
      status: "APPROVED",
      reviewerId: session.user.id,
      approvedAt: new Date(),
    },
  });

  // Enqueue dispatch to background worker — do NOT dispatch inline
  await emailDispatchQueue.add("dispatch-email", { draftId }, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  });

  await db.auditLog.create({
    data: {
      tenantId: session.user.tenantId,
      userId: session.user.id,
      entityType: "EmailDraft",
      entityId: draftId,
      action: "APPROVED",
    },
  });

  revalidatePath("/email/drafts");
  return { success: true, data: updated };
}

export async function rejectDraftAction(draftId: string, rejectionNote: string) {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };
  checkPermission(session.user.role, "email:approve");

  const db = withTenant(session.user.tenantId);
  const draft = await db.emailDraft.findUnique({ where: { id: draftId } });
  if (!draft) return { error: "Draft not found" };
  if (draft.status !== "PENDING_REVIEW") return { error: "Can only reject drafts in PENDING_REVIEW status" };

  const updated = await db.emailDraft.update({
    where: { id: draftId },
    data: {
      status: "REJECTED",
      reviewerId: session.user.id,
      rejectionNote,
    },
  });

  await db.auditLog.create({
    data: {
      tenantId: session.user.tenantId,
      userId: session.user.id,
      entityType: "EmailDraft",
      entityId: draftId,
      action: "REJECTED",
      changes: { rejectionNote },
    },
  });

  revalidatePath("/email/drafts");
  return { success: true, data: updated };
}

export async function getMyDraftsAction() {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };

  const db = withTenant(session.user.tenantId);
  const drafts = await db.emailDraft.findMany({
    where: { authorId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  return { success: true, data: drafts };
}

export async function getPendingApprovalsAction() {
  const session = await auth();
  if (!session?.user?.tenantId) return { error: "Unauthorized" };
  checkPermission(session.user.role, "email:approve");

  const db = withTenant(session.user.tenantId);
  const drafts = await db.emailDraft.findMany({
    where: { status: "PENDING_REVIEW" },
    include: { author: { select: { id: true, name: true, email: true } } },
    orderBy: { submittedAt: "asc" },
  });

  return { success: true, data: drafts };
}
