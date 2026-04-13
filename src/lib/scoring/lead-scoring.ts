import { Deal, Company, Activity } from "@prisma/client";

export type DealWithRelations = Deal & {
  company: Company | null;
  activities: Activity[];
};

/**
 * Calculates a priority score for a Deal on a scale of 1 to 100.
 * The score is based on recency of activity, deal amount, and firmographic data (company size/industry).
 * 
 * @param deal The deal record, including related company and activities
 * @returns An integer between 1 and 100
 */
export function calculatePriorityScore(deal: DealWithRelations): number {
  const PREMIUM_INDUSTRIES = ["Finance", "Healthcare", "Technology", "Enterprise Software"];

  // Recency: max 40 pts
  let daysSinceActivity = 999;
  if (deal.activities && deal.activities.length > 0) {
    const sortedActivities = [...deal.activities].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
    const lastActivity = sortedActivities[0];
    daysSinceActivity = Math.floor((Date.now() - lastActivity.createdAt.getTime()) / 86_400_000);
  }
  const recencyScore = Math.max(0, 40 - daysSinceActivity * 2);

  // Amount: max 30 pts
  const amount = deal.value ?? 0; // Note: using 'value' instead of 'amount' because the Prisma schema uses 'value'
  const amountScore = amount > 0 ? Math.min(30, Math.log10(amount + 1) * 10) : 0;

  // Firmographic: max 30 pts
  // Assuming `company.size` is a string like "51-200" or similar, we should check if it implies > 50 
  // or parse it. The PRD says `companySize > 50 ? 20 : 0`. The company table has `size String?`.
  // Wait, if it's a string, we might need to cast to int if it's a raw number string, or handle ranges
  // For the sake of simplicity, we check if we can parse it as Int or if it matches certain patterns, or use `employeeCount` (which is Int? in schema).
  // The schema has `employeeCount Int?` on Company which is better than `size` which is `String?`.
  const companySize = deal.company?.employeeCount ?? parseInt(deal.company?.size ?? "0") || 0;
  const industry = deal.company?.industry ?? "";
  
  const firmographicScore =
    (companySize > 50 ? 20 : 0) +
    (PREMIUM_INDUSTRIES.includes(industry) ? 10 : 0);

  const total = recencyScore + amountScore + firmographicScore;
  
  // Baseline score of 10 if total is extremely low
  const baseScore = deal.activities.length === 0 && !deal.company ? 10 : 0;
  
  return Math.max(1, Math.min(100, Math.round(Number.isNaN(total) ? 10 : Math.max(total, baseScore))));
}
