import { describe, it, expect, vi, beforeEach } from "vitest";

const { systemFindManyMock, updateMock, createActionMock } = vi.hoisted(() => ({
  systemFindManyMock: vi.fn(),
  updateMock: vi.fn(),
  createActionMock: vi.fn(),
}));

vi.mock("@/lib/db/rls-prisma", () => ({
  systemPrisma: {
    sequenceSubscription: {
      findMany: systemFindManyMock
    }
  },
  withTenant: vi.fn(() => ({
    sequenceSubscription: {
      update: updateMock
    },
    timelineAction: {
      create: createActionMock
    }
  }))
}));

// We'll extract the processor logic into an exported function to test it easily.
import { processSequenceSubscriptions } from "@/workers/sequence.worker";

describe("Sequence Worker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should do nothing if no subscriptions are due", async () => {
    systemFindManyMock.mockResolvedValueOnce([]);
    
    await processSequenceSubscriptions();
    
    expect(systemFindManyMock).toHaveBeenCalled();
    expect(updateMock).not.toHaveBeenCalled();
  });

  it("should process EMAIL step and advance to next step if there is one", async () => {
    systemFindManyMock.mockResolvedValueOnce([
      {
        id: "sub-1",
        tenantId: "t1",
        status: "ACTIVE",
        nextExecutionAt: new Date(),
        currentStepId: "step-1",
        currentStep: {
          id: "step-1",
          type: "EMAIL",
          templateSubject: "Hello",
          templateBody: "World",
          nextStepId: "step-2",
          nextStep: null
        }
      }
    ]);

    await processSequenceSubscriptions();

    expect(createActionMock).toHaveBeenCalled(); // Should log timeline action for sent email
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "sub-1" },
      data: {
        currentStepId: "step-2",
      }
    });
  });

  it("should process DELAY step and update nextExecutionAt", async () => {
    const now = new Date();
    systemFindManyMock.mockResolvedValueOnce([
      {
        id: "sub-2",
        tenantId: "t2",
        status: "ACTIVE",
        nextExecutionAt: now,
        currentStepId: "step-2",
        currentStep: {
          id: "step-2",
          type: "DELAY",
          delayMinutes: 60,
          nextStepId: "step-3"
        }
      }
    ]);

    await processSequenceSubscriptions();

    // Verify nextExecutionAt is updated correctly (now + 60 mins) and it advanced to next step
    expect(updateMock).toHaveBeenCalled();
    const updateCall = updateMock.mock.calls[0][0];
    expect(updateCall.where.id).toBe("sub-2");
    expect(updateCall.data.currentStepId).toBe("step-3");
    expect(updateCall.data.nextExecutionAt.getTime()).toBeGreaterThan(now.getTime() + 59 * 60000);
  });

  it("should mark subscription as COMPLETED if no nextStepId exists on an EMAIL step", async () => {
    systemFindManyMock.mockResolvedValueOnce([
      {
        id: "sub-3",
        tenantId: "t3",
        status: "ACTIVE",
        nextExecutionAt: new Date(),
        currentStepId: "step-1",
        currentStep: {
          id: "step-1",
          type: "EMAIL",
          templateSubject: "Hello",
          templateBody: "World",
          nextStepId: null
        }
      }
    ]);

    await processSequenceSubscriptions();

    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "sub-3" },
      data: {
        status: "COMPLETED",
        currentStepId: null
      }
    });
  });
});
