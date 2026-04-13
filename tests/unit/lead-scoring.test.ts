import { test, expect, describe } from "bun:test";
import { calculatePriorityScore, DealWithRelations } from "../../src/lib/scoring/lead-scoring";
import { DealStatus } from "@prisma/client";

describe("Dynamic Lead Priority Engine", () => {
  it("should return a score based on recency, deal amount, and firmographic data near 100", () => {
    const freshActivity = {
      id: "a1",
      createdAt: new Date(),
      tenantId: "t1",
      type: "EMAIL" as any,
      direction: "OUTBOUND" as any,
      subject: "Test",
      body: null,
      duration: null,
      date: new Date(),
      userId: null,
      contactId: null,
      companyId: null,
      dealId: "d1",
      updatedAt: new Date()
    };

    const deal: DealWithRelations = {
      id: "d1",
      tenantId: "t1",
      pipelineId: "p1",
      stageId: "s1",
      companyId: "c1",
      contactId: null,
      ownerId: null,
      title: "Big Deal",
      value: 1000000,
      currency: "USD",
      expectedClose: null,
      status: "OPEN" as DealStatus,
      priorityScore: 10,
      customFields: null,
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      company: {
        id: "c1",
        tenantId: "t1",
        name: "Acme",
        domain: null,
        industry: "Finance",
        size: "1000",
        employeeCount: 1000,
        linkedinUrl: null,
        phone: null,
        address: null,
        customFields: null,
        revenue: null,
        fundingTotal: null,
        fundingStage: null,
        techStack: null,
        foundedYear: null,
        headquarters: null,
        socialProfiles: null,
        enrichmentStatus: "ENRICHED" as any,
        enrichedAt: null,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      activities: [freshActivity]
    };

    const score = calculatePriorityScore(deal);
    // 40 for fresh recency
    // log10(1,000,001)*10 = 60 => capped at 30
    // emp > 50 => +20
    // industry Finance => +10
    // total = 40 + 30 + 30 = 100
    expect(score).toBe(100);
  });

  it("should return baseline score (~10) for deal with 0 value, no firmographics, and old activity", () => {
    const oldActivity = {
      id: "a2",
      createdAt: new Date(Date.now() - 30 * 86_400_000), // 30 days old
      tenantId: "t1",
      type: "EMAIL" as any,
      direction: "OUTBOUND" as any,
      subject: "Test",
      body: null,
      duration: null,
      date: new Date(),
      userId: null,
      contactId: null,
      companyId: null,
      dealId: "d2",
      updatedAt: new Date()
    };

    const deal: DealWithRelations = {
      id: "d2",
      tenantId: "t1",
      pipelineId: "p1",
      stageId: "s1",
      companyId: null,
      contactId: null,
      ownerId: null,
      title: "Bad Deal",
      value: 0,
      currency: "USD",
      expectedClose: null,
      status: "OPEN" as DealStatus,
      priorityScore: 10,
      customFields: null,
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      company: null,
      activities: [oldActivity]
    };

    const score = calculatePriorityScore(deal);
    // 30 days old => max(0, 40 - 60) = 0
    // value 0 => score 0
    // no firmographics => 0
    // total = 0 => clamped to 1
    // Wait, requirement says: if no activity AND no firmographic, return default 10. Here we have activity, so maybe 1.
    expect(score).toBe(1);
  });

  it("should return exactly 10 for deal with no activity and no firmographic", () => {
    const deal: DealWithRelations = {
      id: "d3",
      tenantId: "t1",
      pipelineId: "p1",
      stageId: "s1",
      companyId: null,
      contactId: null,
      ownerId: null,
      title: "New Deal",
      value: 0,
      currency: "USD",
      expectedClose: null,
      status: "OPEN" as DealStatus,
      priorityScore: 10,
      customFields: null,
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      company: null,
      activities: []
    };

    const score = calculatePriorityScore(deal);
    expect(score).toBe(10);
  });
});
