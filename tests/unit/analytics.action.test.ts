import { describe, it, expect, vi, beforeEach } from "vitest";
import { getPipelineAggregatesAction } from "@/actions/analytics.action";
import { auth } from "@/lib/auth";
import { prismaWithTenant } from "@/lib/rls-prisma";

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/lib/rls-prisma", () => ({
  prismaWithTenant: vi.fn(),
}));

describe("Analytics Action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockTenantId = "tenant-1";

  it("returns unauthorized if no session", async () => {
    (auth as any).mockResolvedValueOnce(null);
    const result = await getPipelineAggregatesAction();
    expect(result).toEqual({ success: false, error: "Unauthorized" });
  });

  it("fetches and maps pipeline aggregates correctly", async () => {
    (auth as any).mockResolvedValueOnce({ user: { tenantId: mockTenantId } });

    const mockGroupBy = vi.fn().mockResolvedValue([
      { stageId: "stage-1", _sum: { value: 100000 }, _count: { id: 2 } },
      { stageId: "stage-2", _sum: { value: 50000 }, _count: { id: 1 } },
    ]);

    const mockFindMany = vi.fn().mockResolvedValue([
      { id: "stage-1", name: "New", order: 1 },
      { id: "stage-2", name: "Active", order: 2 },
      { id: "stage-3", name: "Closed", order: 3 },
    ]);

    (prismaWithTenant as any).mockReturnValue({
      deal: { groupBy: mockGroupBy },
      pipelineStage: { findMany: mockFindMany },
    });

    const result = await getPipelineAggregatesAction();

    expect(prismaWithTenant).toHaveBeenCalledWith(mockTenantId);
    expect(mockGroupBy).toHaveBeenCalledWith({
      by: ["stageId"],
      _sum: { value: true },
      _count: { id: true },
    });
    
    expect(result.success).toBe(true);
    if (!result.success) return;
    
    expect(result.data).toHaveLength(3);
    expect(result.data[0]).toEqual({ stage: "New", totalValue: 100000, count: 2 });
    expect(result.data[1]).toEqual({ stage: "Active", totalValue: 50000, count: 1 });
    expect(result.data[2]).toEqual({ stage: "Closed", totalValue: 0, count: 0 }); // Empty stage
  });

  it("handles db errors gracefully", async () => {
    (auth as any).mockResolvedValueOnce({ user: { tenantId: mockTenantId } });
    
    (prismaWithTenant as any).mockReturnValue({
      deal: { 
        groupBy: vi.fn().mockRejectedValue(new Error("DB Error"))
      }
    });

    const result = await getPipelineAggregatesAction();
    expect(result).toEqual({ success: false, error: "Failed to fetch pipeline aggregates" });
  });
});
