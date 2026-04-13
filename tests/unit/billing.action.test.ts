import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock dependencies before importing the action ──────────────────────────

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/lib/db/rls-prisma", () => ({
  systemPrisma: {
    tenant: {
      findUnique: vi.fn(),
    },
    creditEvent: {
      findMany: vi.fn(),
    },
  },
}));

import { auth } from "@/lib/auth";
import { systemPrisma } from "@/lib/db/rls-prisma";
import { getBillingOverviewAction, TOTAL_CREDITS_MVP } from "@/actions/billing.action";

const mockAuth = auth as ReturnType<typeof vi.fn>;
const mockTenantFindUnique = systemPrisma.tenant.findUnique as ReturnType<typeof vi.fn>;
const mockCreditEventFindMany = systemPrisma.creditEvent.findMany as ReturnType<typeof vi.fn>;

// ── Helpers ────────────────────────────────────────────────────────────────

function makeSession(role: string) {
  return {
    user: {
      id: "user-1",
      tenantId: "tenant-abc",
      role,
    },
  };
}

function makeCreditEvents(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `evt-${i}`,
    action: i % 2 === 0 ? "ENRICHMENT_API" : "EMAIL_SEQUENCE",
    createdAt: new Date(Date.now() - i * 60_000),
  }));
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe("getBillingOverviewAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns Forbidden when role is MANAGER", async () => {
    mockAuth.mockResolvedValue(makeSession("MANAGER"));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("Forbidden");
    }
    // Must NOT touch the database
    expect(mockTenantFindUnique).not.toHaveBeenCalled();
    expect(mockCreditEventFindMany).not.toHaveBeenCalled();
  });

  it("returns Forbidden when role is REP", async () => {
    mockAuth.mockResolvedValue(makeSession("REP"));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("Forbidden");
    }
  });

  it("returns Unauthorized when there is no session", async () => {
    mockAuth.mockResolvedValue(null);

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("Unauthorized");
    }
  });

  it("returns aggregated billing data for an ADMIN session", async () => {
    mockAuth.mockResolvedValue(makeSession("ADMIN"));
    mockTenantFindUnique.mockResolvedValue({ availableCredits: 350 });
    mockCreditEventFindMany.mockResolvedValue(makeCreditEvents(5));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.availableCredits).toBe(350);
      expect(result.data.totalCredits).toBe(TOTAL_CREDITS_MVP);
      expect(result.data.recentEvents).toHaveLength(5);
      // Verify label mapping
      expect(result.data.recentEvents[0].actionLabel).toBe("Enrichment API");
      expect(result.data.recentEvents[1].actionLabel).toBe("Email Sequence");
    }
  });

  it("returns aggregated billing data for an OWNER session", async () => {
    mockAuth.mockResolvedValue(makeSession("OWNER"));
    mockTenantFindUnique.mockResolvedValue({ availableCredits: 0 });
    mockCreditEventFindMany.mockResolvedValue(makeCreditEvents(3));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.availableCredits).toBe(0);
    }
  });

  it("clamps recentEvents list to a maximum of 20 items", async () => {
    mockAuth.mockResolvedValue(makeSession("ADMIN"));
    mockTenantFindUnique.mockResolvedValue({ availableCredits: 100 });
    // Simulate DB returning exactly 20 (take:20 enforces this at the DB level)
    mockCreditEventFindMany.mockResolvedValue(makeCreditEvents(20));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.recentEvents.length).toBeLessThanOrEqual(20);
    }
    // Assert the take:20 constraint was passed to Prisma
    expect(mockCreditEventFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 20 })
    );
  });

  it("handles empty credit event history gracefully", async () => {
    mockAuth.mockResolvedValue(makeSession("ADMIN"));
    mockTenantFindUnique.mockResolvedValue({ availableCredits: 500 });
    mockCreditEventFindMany.mockResolvedValue([]);

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.recentEvents).toHaveLength(0);
    }
  });

  it("returns error when Prisma throws", async () => {
    mockAuth.mockResolvedValue(makeSession("ADMIN"));
    mockTenantFindUnique.mockRejectedValue(new Error("DB connection failed"));

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("Failed to fetch billing overview");
    }
  });

  it("maps unknown action codes to the raw action string as label", async () => {
    mockAuth.mockResolvedValue(makeSession("ADMIN"));
    mockTenantFindUnique.mockResolvedValue({ availableCredits: 200 });
    mockCreditEventFindMany.mockResolvedValue([
      { id: "evt-x", action: "UNKNOWN_FUTURE_ACTION", createdAt: new Date() },
    ]);

    const result = await getBillingOverviewAction();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.recentEvents[0].actionLabel).toBe("UNKNOWN_FUTURE_ACTION");
    }
  });
});
