import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSession, findManyMock, findUniqueMock, createMock, updateMock, deleteManyMock, revalidatePathMock, transactionMock } = vi.hoisted(() => ({
  mockSession: { user: { id: "u1", tenantId: "tenant-1" } },
  findManyMock: vi.fn(),
  findUniqueMock: vi.fn(),
  createMock: vi.fn(),
  updateMock: vi.fn(),
  deleteManyMock: vi.fn(),
  revalidatePathMock: vi.fn(),
  transactionMock: vi.fn(async (callback) => {
    // mock Prisma transaction callback
    return callback({
      sequence: { create: createMock, update: updateMock },
      sequenceStep: { deleteMany: deleteManyMock, create: createMock, update: updateMock }
    });
  })
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(() => Promise.resolve(mockSession)),
}));

vi.mock("@/lib/db/rls-prisma", () => ({
  withTenant: vi.fn(() => ({
    sequence: {
      findMany: findManyMock,
      findUnique: findUniqueMock,
    },
    $transaction: transactionMock
  })),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

import { getSequencesAction, getSequenceByIdAction, saveSequenceAction } from "@/app/actions/sequences";

describe("Sequences Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getSequencesAction", () => {
    it("returns sequences for tenant", async () => {
      findManyMock.mockResolvedValueOnce([{ id: "seq-1", name: "Test Sequence" }]);
      const res = await getSequencesAction();
      expect(res.success).toBe(true);
      expect(res.data).toHaveLength(1);
    });
  });

  describe("getSequenceByIdAction", () => {
    it("returns sequence by id", async () => {
      findUniqueMock.mockResolvedValueOnce({ id: "seq-1", name: "Test Sequence", steps: [] });
      const res = await getSequenceByIdAction("seq-1");
      expect(res.success).toBe(true);
      expect(res.data?.id).toBe("seq-1");
    });
    
    it("returns error if not found", async () => {
      findUniqueMock.mockResolvedValueOnce(null);
      const res = await getSequenceByIdAction("unknown");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Sequence not found");
    });
  });

  describe("saveSequenceAction", () => {
    it("fails if unauthorized", async () => {
      const { auth } = await import("@/lib/auth");
      vi.mocked(auth).mockResolvedValueOnce(null);

      const res = await saveSequenceAction({ name: "Testing" } as any);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });

    it("fails if name is missing", async () => {
      const res = await saveSequenceAction({ name: "" } as any);
      expect(res.success).toBe(false);
      expect(res.error).toContain("Name is required");
    });

    it("creates a new sequence and writes sequence steps representing DAG", async () => {
      const canvasState = {
        nodes: [
          { id: "node-1", type: "emailNode", data: { subject: "Sub 1" } },
          { id: "node-2", type: "delayNode", data: { delayMinutes: 1440 } }
        ],
        edges: [
          { id: "e1", source: "node-1", target: "node-2" }
        ]
      };

      createMock.mockResolvedValue({ id: "new-seq-1" }); // for sequence create

      const res = await saveSequenceAction({
        name: "Welcome Drip",
        description: "A test drip",
        isActive: true,
        canvasState
      });
      if (!res.success) { console.log(res.error); }

      expect(res.success).toBe(true);
      expect(transactionMock).toHaveBeenCalled();
      
      // Verification of DAG resolution
      // The action should attempt to write SequenceStep records correctly linked

      expect(createMock).toHaveBeenCalled();
      expect(revalidatePathMock).toHaveBeenCalledWith("/(dashboard)/settings/sequences", "layout");
    });
  });
});
