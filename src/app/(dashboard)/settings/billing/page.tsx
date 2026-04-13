import { redirect } from "next/navigation";
import { getBillingOverviewAction } from "@/actions/billing.action";
import { CreditUsagePanel } from "@/components/crm/billing/CreditUsagePanel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard } from "lucide-react";

export const metadata = {
  title: "Billing | Settings | AINAR CRM",
  description: "View your workspace credit consumption and billing cycle overview.",
};

export default async function BillingSettingsPage() {
  const result = await getBillingOverviewAction();

  // Non-admin gate: action returns Forbidden, redirect server-side
  if (!result.success) {
    if (result.error === "Forbidden" || result.error === "Unauthorized") {
      redirect("/dashboard");
    }
    // For other errors, still show the page but with an error state
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 ring-1 ring-indigo-500/20">
            <CreditCard className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <CardTitle className="text-base">Credit Consumption</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Workspace usage for the current billing cycle
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {result.success ? (
          <CreditUsagePanel data={result.data} />
        ) : (
          <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
            Failed to load billing data. Please refresh the page.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
