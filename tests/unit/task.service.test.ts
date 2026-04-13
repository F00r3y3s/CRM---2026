import { describe, it, expect, vi, beforeEach } from "vitest";
import { TaskService } from "@/lib/services/task.service";

// Mock RLS Prisma client
const mockTasks = [
  { id: "task-1", tenantId: "tenant-1", title: "Task 1", assigneeId: "u1", createdBy: "u2", relatedEntityType: "Deal", relatedEntityId: "d1" },
  { id: "task-2", tenantId: "tenant-1", title: "Task 2", assigneeId: "u2", createdBy: "u1", relatedEntityType: "Contact", relatedEntityId: "c1" },
];

const findManyMock = vi.fn().mockResolvedValue(mockTasks);

vi.mock("@/lib/db/rls-prisma", () => ({
  withTenant: vi.fn(() => ({
    task: { findMany: findManyMock },
  })),
}));

describe("TaskService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getMyTasks", () => {
    it("fetches tasks where user is assignee or creator", async () => {
      await TaskService.getMyTasks("tenant-1", "u1");

      expect(findManyMock).toHaveBeenCalledWith(expect.objectContaining({
        where: {
          tenantId: "tenant-1",
          OR: [
            { assigneeId: "u1" },
            { createdBy: "u1" }
          ]
        }
      }));
    });
  });

  describe("getTasksByEntity", () => {
    it("fetches tasks for specific entity", async () => {
      await TaskService.getTasksByEntity("tenant-1", "Deal", "d1");

      expect(findManyMock).toHaveBeenCalledWith(expect.objectContaining({
        where: {
          tenantId: "tenant-1",
          relatedEntityType: "Deal",
          relatedEntityId: "d1"
        }
      }));
    });
  });
});
