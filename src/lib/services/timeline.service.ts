import { withTenant } from "@/lib/db/rls-prisma";
import type { Activity, EmailDraft, Note, User, Task } from "@prisma/client";

// ---------------------------------------------------------------------------
// Discriminated union — every item carries its source tag and a normalised
// createdAt for top-level sorting across data types.
// ---------------------------------------------------------------------------
export type ActivityTimelineItem = {
  tag: "activity";
  data: Activity & { user: User | null };
  createdAt: Date;
};

export type NoteTimelineItem = {
  tag: "note";
  data: Note & { user: User | null };
  createdAt: Date;
};

export type EmailTimelineItem = {
  tag: "email";
  data: EmailDraft & { author: User };
  createdAt: Date;
};

export type TaskTimelineItem = {
  tag: "task";
  data: Task & { assignee: User | null, creator: User };
  createdAt: Date;
};

export type TimelineItem =
  | ActivityTimelineItem
  | NoteTimelineItem
  | EmailTimelineItem
  | TaskTimelineItem;

// ---------------------------------------------------------------------------
// TimelineService
// ---------------------------------------------------------------------------
export class TimelineService {
  /**
   * Returns a chronologically-merged (most-recent first) list of Activities,
   * Notes, and sent/approved EmailDrafts for a given entity.
   *
   * 🛑 MANDATORY: uses withTenant — never raw prisma.
   */
  static async getUnifiedTimeline(
    tenantId: string,
    entityType: "Contact" | "Deal",
    entityId: string
  ): Promise<TimelineItem[]> {
    const db = withTenant(tenantId);

    const entityFilter =
      entityType === "Contact"
        ? { contactId: entityId }
        : { dealId: entityId };

    // Fetch all three data sources in parallel
    const [activities, notes, emails, tasks] = await Promise.all([
      db.activity.findMany({
        where: { tenantId, ...entityFilter },
        include: { user: true },
        orderBy: { createdAt: "desc" },
      }),
      db.note.findMany({
        where: { tenantId, ...entityFilter },
        include: { user: true },
        orderBy: { createdAt: "desc" },
      }),
      db.emailDraft.findMany({
        where: {
          tenantId,
          ...(entityType === "Contact"
            ? { contactId: entityId }
            : { dealId: entityId }),
          status: { in: ["SENT", "APPROVED"] },
        },
        include: { author: true },
        orderBy: { createdAt: "desc" },
      }),
      db.task.findMany({
        where: {
          tenantId,
          relatedEntityType: entityType,
          relatedEntityId: entityId,
        },
        include: { assignee: true, creator: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // Map each dataset to TimelineItem
    const activityItems: ActivityTimelineItem[] = activities.map((a) => ({
      tag: "activity",
      data: a,
      createdAt: a.createdAt,
    }));

    const noteItems: NoteTimelineItem[] = notes.map((n) => ({
      tag: "note",
      data: n,
      createdAt: n.createdAt,
    }));

    const emailItems: EmailTimelineItem[] = emails.map((e) => ({
      tag: "email",
      data: e as EmailDraft & { author: User },
      createdAt: e.createdAt,
    }));

    const taskItems: TaskTimelineItem[] = tasks.map((t) => ({
      tag: "task",
      data: t as Task & { assignee: User | null, creator: User },
      createdAt: t.createdAt,
    }));

    // Merge and sort descending by createdAt
    const merged: TimelineItem[] = [
      ...activityItems,
      ...noteItems,
      ...emailItems,
      ...taskItems,
    ];
    merged.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return merged;
  }
}
