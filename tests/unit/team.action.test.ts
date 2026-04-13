import { describe, it, expect, vi, beforeEach } from "vitest";
import { inviteUserAction, updateUserRoleAction } from "../../src/actions/team.action";

// Mock systemPrisma
vi.mock("../../src/lib/db/rls-prisma", () => ({
  systemPrisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

// Mock bcryptjs to avoid slow hashing in tests
vi.mock("bcryptjs", () => ({
  default: { hash: vi.fn().mockResolvedValue("hashed_password") },
  hash: vi.fn().mockResolvedValue("hashed_password"),
}));

import { systemPrisma } from "../../src/lib/db/rls-prisma";

describe("inviteUserAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns error if caller lacks team:manage permission", async () => {
    const result = await inviteUserAction(
      { email: "a@b.com", name: "Alice", role: "REP" },
      "tenant-1",
      "REP" // REP does not have team:manage
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("permission");
  });

  it("returns error if email already exists", async () => {
    vi.mocked(systemPrisma.user.findUnique).mockResolvedValueOnce({ id: "existing" } as any);
    const result = await inviteUserAction(
      { email: "existing@b.com", name: "Bob", role: "REP" },
      "tenant-1",
      "ADMIN"
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("already exists");
  });

  it("creates user and returns success for valid ADMIN caller", async () => {
    vi.mocked(systemPrisma.user.findUnique).mockResolvedValueOnce(null);
    vi.mocked(systemPrisma.user.create).mockResolvedValueOnce({
      id: "new-user-1",
      email: "new@b.com",
      name: "NewUser",
      role: "REP",
    } as any);

    const result = await inviteUserAction(
      { email: "new@b.com", name: "NewUser", role: "REP" },
      "tenant-1",
      "ADMIN"
    );
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("new@b.com");
  });

  it("rejects invalid role values", async () => {
    const result = await inviteUserAction(
      { email: "a@b.com", name: "Alice", role: "OWNER" }, // OWNER not assignable
      "tenant-1",
      "ADMIN"
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("Invalid option");
  });
});

describe("updateUserRoleAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns error if caller lacks team:manage permission", async () => {
    const result = await updateUserRoleAction("user-1", "MANAGER", "tenant-1", "REP", "caller-user");
    expect(result.success).toBe(false);
    expect(result.error).toContain("permission");
  });

  it("returns error if target user belongs to a different tenant", async () => {
    vi.mocked(systemPrisma.user.findUnique).mockResolvedValueOnce({
      tenantId: "tenant-DIFFERENT",
      role: "REP",
    } as any);
    const result = await updateUserRoleAction("user-1", "MANAGER", "tenant-1", "ADMIN", "caller-user");
    expect(result.success).toBe(false);
    expect(result.error).toContain("different workspace");
  });

  it("returns error if target user is OWNER", async () => {
    vi.mocked(systemPrisma.user.findUnique).mockResolvedValueOnce({
      tenantId: "tenant-1",
      role: "OWNER",
    } as any);
    const result = await updateUserRoleAction("owner-id", "MANAGER", "tenant-1", "ADMIN", "caller-user");
    expect(result.success).toBe(false);
    expect(result.error).toContain("Owner role cannot be changed");
  });

  it("updates role successfully for valid caller", async () => {
    vi.mocked(systemPrisma.user.findUnique).mockResolvedValueOnce({
      tenantId: "tenant-1",
      role: "REP",
    } as any);
    vi.mocked(systemPrisma.user.update).mockResolvedValueOnce({
      id: "user-1",
      role: "MANAGER",
    } as any);

    const result = await updateUserRoleAction("user-1", "MANAGER", "tenant-1", "ADMIN", "caller-user");
    expect(result.success).toBe(true);
    expect(result.data?.role).toBe("MANAGER");
  });
});
