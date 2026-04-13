import { Suspense } from "react";
import { getPipelineAggregatesAction } from "@/actions/analytics.action";
import { PipelineFunnelChart } from "@/components/crm/analytics/PipelineFunnelChart";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Analytics Dashboard | AINAR CRM",
  description: "Real-time pipeline analytics and metrics.",
};

export default async function AnalyticsPage() {
  const session = await auth();
  
  // Quick role check, fallback to dashboard if not permitted
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")) {
    // Only Admin and Manager can see analytics
    redirect("/dashboard");
  }

  return (
    <div className="flex-1 space-y-4">
      <PageHeader
        title="Analytics Dashboard"
        description="Monitor your pipeline aggregates and performance metrics."
      />
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsContent />
      </Suspense>
    </div>
  );
}

async function AnalyticsContent() {
  const result = await getPipelineAggregatesAction();

  if (!result.success || !result.data) {
    return (
      <div className="p-8 text-center text-red-500 bg-red-500/10 rounded-xl border border-red-500/20">
        Failed to load pipeline analytics. {result.error}
      </div>
    );
  }

  return <PipelineFunnelChart data={result.data} />;
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={`skel-card-${i}`} className="bg-slate-800 border-slate-700">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-1/2 bg-slate-700" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-3/4 bg-slate-700" />
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Card className="bg-slate-800 border-slate-700 pt-6">
        <CardContent>
          <Skeleton className="h-[400px] w-full bg-slate-700 rounded-lg" />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={`skel-stage-${i}`} className="bg-slate-800 border-slate-700">
             <CardContent className="p-4 flex flex-col items-center justify-center space-y-2">
               <Skeleton className="h-5 w-20 bg-slate-700 mb-1" />
               <Skeleton className="h-6 w-16 bg-slate-700" />
               <Skeleton className="h-4 w-24 bg-slate-700" />
             </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
