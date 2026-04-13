import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Mock the RLS Prisma client so we never hit the database in unit tests.
// withTenant() returns a mock "db" object whose model methods we control.
// ---------------------------------------------------------------------------
const mockActivities = [
  {
    id: "act-1",
    tag: "activity",
    type: "CALL",
    direction: "INBOUND",
    subject: "Discovery call",
    body: null,
    tenantId: "t1",
    contactId: "c1",
    dealId: null,
    userId: "u1",
    companyId: null,
    date: new Date("2026-04-01T10:00:00Z"),
    createdAt: new Date("2026-04-01T10:00:00Z"),
    updatedAt: new Date("2026-04-01T10:00:00Z"),
    user: { id: "u1", name: "Alice" },
  },
];

const mockNotes = [
  {
    id: "note-1",
    tenantId: "t1",
    body: "Followed up via email",
    contactId: "c1",
    dealId: null,
    companyId: null,
    userId: "u1",
    createdAt: new Date("2026-04-02T09:00:00Z"),
    updatedAt: new Date("2026-04-02T09:00:00Z"),
    user: { id: "u1", name: "Alice" },
  },
];

const mockEmails = [
  {
    id: "email-1",
    tenantId: "t1",
    authorId: "u1",
    reviewerId: null,
    contactId: "c1",
    dealId: null,
    subject: "Proposal sent",
    body: "Please find our proposal attached.",
    toEmail: "bob@example.com",
    status: "SENT",
    accountId: null,
    rejectionNote: null,
    submittedAt: null,
    approvedAt: null,
    sentAt: new Date("2026-04-03T14:00:00Z"),
    createdAt: new Date("2026-04-03T14:00:00Z"),
    updatedAt: new Date("2026-04-03T14:00:00Z"),
    author: { id: "u1", name: "Alice" },
  },
];

// Build a mock DB client mimicking the Prisma API shape
function buildMockDb() {
  return {
    activity: {
      findMany: vi.fn().mockResolvedValue(mockActivities),
    },
    note: {
      findMany: vi.fn().mockResolvedValue(mockNotes),
    },
    emailDraft: {
      findMany: vi.fn().mockResolvedValue(mockEmails),
    },
    task: {
      findMany: vi.fn().mockResolvedValue([]),
    },
  };
}

let mockDb: ReturnType<typeof buildMockDb>;

vi.mock("@/lib/db/rls-prisma", () => ({
  withTenant: vi.fn(() => mockDb),
}));

// ---------------------------------------------------------------------------
// Import AFTER mocks are hoisted
// ---------------------------------------------------------------------------
import { TimelineService } from "@/lib/services/timeline.service";

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("TimelineService.getUnifiedTimeline", () => {
  beforeEach(() => {
    mockDb = buildMockDb();
    vi.clearAllMocks();
  });

  it("merges Activities, Notes, and Emails into a single array", async () => {
    const items = await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");
    expect(items).toHaveLength(3);
  });

  it("assigns correct tag to each item", async () => {
    const items = await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");
    const tags = items.map((i) => i.tag).sort();
    expect(tags).toEqual(["activity", "email", "note"]);
  });

  it("sorts items descending by createdAt (most recent first)", async () => {
    const items = await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");
    // email: Apr 3, note: Apr 2, activity: Apr 1
    expect(items[0].tag).toBe("email");
    expect(items[1].tag).toBe("note");
    expect(items[2].tag).toBe("activity");

    // Explicitly verify descending order
    for (let i = 0; i < items.length - 1; i++) {
      expect(items[i].createdAt.getTime()).toBeGreaterThanOrEqual(
        items[i + 1].createdAt.getTime()
      );
    }
  });

  it("returns empty array when all sources are empty", async () => {
    mockDb.activity.findMany.mockResolvedValue([]);
    mockDb.note.findMany.mockResolvedValue([]);
    mockDb.emailDraft.findMany.mockResolvedValue([]);

    const items = await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");
    expect(items).toHaveLength(0);
  });

  it("uses contactId filter for Contact entity type", async () => {
    await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");

    const activityCall = mockDb.activity.findMany.mock.calls[0][0];
    expect(activityCall.where).toMatchObject({ contactId: "c1" });

    const noteCall = mockDb.note.findMany.mock.calls[0][0];
    expect(noteCall.where).toMatchObject({ contactId: "c1" });
  });

  it("uses dealId filter for Deal entity type", async () => {
    await TimelineService.getUnifiedTimeline("t1", "Deal", "d1");

    const activityCall = mockDb.activity.findMany.mock.calls[0][0];
    expect(activityCall.where).toMatchObject({ dealId: "d1" });

    const noteCall = mockDb.note.findMany.mock.calls[0][0];
    expect(noteCall.where).toMatchObject({ dealId: "d1" });
  });

  it("filters emails to SENT and APPROVED statuses only", async () => {
    await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");

    const emailCall = mockDb.emailDraft.findMany.mock.calls[0][0];
    expect(emailCall.where.status).toEqual({ in: ["SENT", "APPROVED"] });
  });

  it("handles items with identical createdAt timestamps stably", async () => {
    const sameTime = new Date("2026-04-02T09:00:00Z");
    mockDb.activity.findMany.mockResolvedValue([
      { ...mockActivities[0], createdAt: sameTime },
    ]);
    mockDb.note.findMany.mockResolvedValue([
      { ...mockNotes[0], createdAt: sameTime },
    ]);
    mockDb.emailDraft.findMany.mockResolvedValue([]);

    const items = await TimelineService.getUnifiedTimeline("t1", "Contact", "c1");
    expect(items).toHaveLength(2);
    // Both have same time — sort should not throw and all items present
    items.forEach((item) => {
      expect(item.createdAt.getTime()).toBe(sameTime.getTime());
    });
  });
});
