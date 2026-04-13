import { describe, it, expect, vi, beforeEach } from "vitest";

const { systemFindManyMock, updateMock, createActionMock } = vi.hoisted(() => ({
  systemFindManyMock: vi.fn(),
  updateMock: vi.fn(),
  createActionMock: vi.fn(),
}));

vi.mock("@/lib/db/rls-prisma", () => ({
  systemPrisma: {
    contact: {
      findMany: vi.fn(async ({ where }) => {
        if (where.email === "prospect@example.com") {
          return [{ id: "contact-1", email: "prospect@example.com" }];
        }
        return [];
      })
    },
    sequenceSubscription: {
      findMany: systemFindManyMock
    }
  },
  withTenant: vi.fn(() => ({
    sequenceSubscription: {
      update: updateMock
    },
    activity: {
      create: createActionMock
    }
  }))
}));

import { processSyncJob } from "@/workers/sync.worker";

describe("Webhook Sync Worker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should skip if no senderEmail is in payload", async () => {
    const res = await processSyncJob({
      provider: "google",
      receivedAt: Date.now(),
      payload: { subject: "Hello" }
    });
    
    expect(res.skipped).toBe(true);
    expect(systemFindManyMock).not.toHaveBeenCalled();
  });

  it("should skip if senderEmail does not match any contact", async () => {
    const res = await processSyncJob({
      provider: "google",
      receivedAt: Date.now(),
      payload: { senderEmail: "unknown@example.com" }
    });
    
    expect(res.skipped).toBe(true);
    expect(res.reason).toBe("Sender is not a known Contact");
    expect(systemFindManyMock).not.toHaveBeenCalled();
  });

  it("should halt sequence if active subscription exists for the contact's email", async () => {
    systemFindManyMock.mockResolvedValueOnce([
      {
        id: "sub-1",
        tenantId: "t1",
        userId: "u1",
        contactId: "contact-1",
        sequenceId: "seq-1",
        status: "ACTIVE"
      }
    ]);

    const res = await processSyncJob({
      provider: "google",
      receivedAt: Date.now(),
      payload: { senderEmail: "prospect@example.com", subject: "Re: Following up", body: "Stop emailing me." }
    });

    expect(res.success).toBe(true);
    expect(res.haltedCount).toBe(1);

    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "sub-1" },
      data: { status: "HALTED" }
    });

    expect(createActionMock).toHaveBeenCalled();
    const createCall = createActionMock.mock.calls[0][0];
    expect(createCall.data.direction).toBe("INBOUND");
    expect(createCall.data.subject).toContain("Sequence Halted");
  });

  it("should do nothing if contact matches but no active subscriptions", async () => {
    systemFindManyMock.mockResolvedValueOnce([]);

    const res = await processSyncJob({
      provider: "google",
      receivedAt: Date.now(),
      payload: { senderEmail: "prospect@example.com" }
    });

    expect(res.success).toBe(true);
    expect(res.haltedCount).toBe(0);
    expect(updateMock).not.toHaveBeenCalled();
  });
});
