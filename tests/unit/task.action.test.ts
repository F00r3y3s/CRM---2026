import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockSession, createMock, revalidatePathMock } = vi.hoisted(() => ({
  mockSession: { user: { id: "u1", tenantId: "tenant-1" } },
  createMock: vi.fn().mockResolvedValue({ id: "task-1" }),
  revalidatePathMock: vi.fn()
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(() => Promise.resolve(mockSession)),
}));

vi.mock("@/lib/db/rls-prisma", () => ({
  withTenant: vi.fn(() => ({
    task: { create: createMock },
  })),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

import { createTaskAction } from "@/app/actions/tasks";

describe("createTaskAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fails if unauthorized", async () => {
    const { auth } = await import("@/lib/auth");
    vi.mocked(auth).mockResolvedValueOnce(null);

    const res = await createTaskAction({ title: "Test" } as any);
    expect(res.success).toBe(false);
    expect(res.error).toBe("Unauthorized");
  });

  it("fails if title is missing", async () => {
    const res = await createTaskAction({ title: "" } as any);
    expect(res.success).toBe(false);
    expect(res.error).toContain("Title is required");
  });

  it("creates task and revalidates paths successfully", async () => {
    const res = await createTaskAction({
      title: "Follow up",
      priority: "HIGH",
      status: "TODO",
      relatedEntityType: "Contact",
      relatedEntityId: "c1",
    });

    expect(res.success).toBe(true);
    expect(createMock).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        title: "Follow up",
        priority: "HIGH",
        status: "TODO",
        relatedEntityType: "Contact",
        relatedEntityId: "c1",
      })
    }));
    
    expect(revalidatePathMock).toHaveBeenCalledWith("/(dashboard)/tasks", "layout");
    expect(revalidatePathMock).toHaveBeenCalledWith("/(dashboard)/contacts/c1", "page");
  });
});
