"use client";

import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";
import type { BillingOverviewData } from "@/lib/billing-utils";
import { AlertTriangle, Info, TrendingUp, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface CreditUsagePanelProps {
  data: BillingOverviewData;
}

function getProgressConfig(percentUsed: number) {
  if (percentUsed >= 90) {
    return {
      progressClass: "h-3 [&>div]:bg-red-500",
      bannerClass: "flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3",
      iconClass: "h-4 w-4 shrink-0 text-red-400 mt-0.5",
      icon: AlertTriangle,
      messageClass: "text-sm text-red-400 font-medium",
      message:
        "⚠️ You are approaching your credit limit. Upgrade to avoid service interruption.",
      severity: "critical" as const,
    };
  }
  if (percentUsed >= 75) {
    return {
      progressClass: "h-3 [&>div]:bg-amber-500",
      bannerClass: "flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3",
      iconClass: "h-4 w-4 shrink-0 text-amber-400 mt-0.5",
      icon: AlertTriangle,
      messageClass: "text-sm text-amber-400 font-medium",
      message: `You are using ${Math.round(percentUsed)}% of your credits.`,
      severity: "warning" as const,
    };
  }
  return {
    progressClass: "h-3 [&>div]:bg-indigo-500",
    bannerClass: "flex items-start gap-3 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-4 py-3",
    iconClass: "h-4 w-4 shrink-0 text-indigo-400 mt-0.5",
    icon: Info,
    messageClass: "text-sm text-indigo-400",
    message: `You have ${Math.round(100 - percentUsed)}% of your credits remaining this billing cycle.`,
    severity: "info" as const,
  };
}

export function CreditUsagePanel({ data }: CreditUsagePanelProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const { availableCredits, totalCredits, recentEvents } = data;
  const creditsUsed = totalCredits - availableCredits;
  const percentUsed = Math.min((creditsUsed / totalCredits) * 100, 100);
  const config = getProgressConfig(percentUsed);
  const BannerIcon = config.icon;

  if (!isClient) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
             <Skeleton className="h-6 w-32 bg-slate-800" />
             <Skeleton className="h-8 w-16 bg-slate-800" />
          </div>
          <Skeleton className="h-3 w-full bg-slate-800" />
          <Skeleton className="h-12 w-full bg-slate-800/50 rounded-lg" />
        </div>
        <div className="space-y-3">
           <Skeleton className="h-5 w-40 bg-slate-800 mb-2" />
           {[1, 2, 3].map(i => (
             <Skeleton key={i} className="h-10 w-full bg-slate-800/40 rounded" />
           ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Credit Usage Summary */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-indigo-400" />
              <span className="text-sm font-semibold text-foreground">Credit Balance</span>
            </div>
            <p className="text-xs text-muted-foreground pl-6">
              {creditsUsed} / {totalCredits} credits consumed this billing cycle
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-foreground">{availableCredits}</span>
            <span className="text-sm text-muted-foreground ml-1">remaining</span>
          </div>
        </div>

        {/* Progress bar */}
        <Progress value={percentUsed} className={config.progressClass} />

        {/* Status banner */}
        <div className={config.bannerClass}>
          <BannerIcon className={config.iconClass} />
          <p className={config.messageClass}>{config.message}</p>
        </div>
      </div>

      {/* Credit Event History */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pb-1 border-b border-border">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Recent Credit Activity</h3>
          {recentEvents.length > 0 && (
            <span className="ml-auto text-xs text-muted-foreground">
              Last {recentEvents.length} events
            </span>
          )}
        </div>

        {recentEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <Zap className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-sm">No credit activity this billing cycle.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-lg overflow-hidden border border-border">
            {recentEvents.map((event, idx) => (
              <li
                key={event.id}
                className={`flex items-center justify-between px-4 py-2.5 ${
                  idx % 2 === 0 ? "bg-slate-800/50" : "bg-transparent"
                }`}
              >
                <span className="text-sm text-foreground font-medium">
                  {event.actionLabel}
                </span>
                <span className="text-xs text-muted-foreground">
                  {isClient 
                    ? formatDistanceToNow(new Date(event.createdAt), { addSuffix: true })
                    : "Calculating..."}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
