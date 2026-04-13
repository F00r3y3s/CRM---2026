export const TOTAL_CREDITS_MVP = 500;

export const ACTION_LABELS: Record<string, string> = {
  ENRICHMENT_API: "Enrichment API",
  EMAIL_SEQUENCE: "Email Sequence",
};

export type CreditEventItem = {
  id: string;
  action: string;
  actionLabel: string;
  createdAt: Date;
};

export type BillingOverviewData = {
  availableCredits: number;
  totalCredits: number;
  recentEvents: CreditEventItem[];
};
