"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Sparkles, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { enrichContactAction } from "@/app/actions/enrichment";
import { recalculateScoreAction } from "@/app/actions/scoring";
import { toast } from "sonner";

interface ContactActionsProps {
  contactId: string;
  tenantId: string;
}

export function ContactActions({ contactId, tenantId }: ContactActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleEnrich = () => {
    startTransition(async () => {
      toast.info("Enrichment job started...");
      const res = await enrichContactAction(tenantId, contactId);
      if (res.success) toast.success("Enrichment queued successfully. Details will update shortly.");
      else toast.error(res.error || "Failed to start enrichment");
    });
  };

  const handleScore = () => {
    startTransition(async () => {
      const res = await recalculateScoreAction(tenantId, contactId);
      if (res.success) toast.success("Score recalculation queued successfully.");
      else toast.error(res.error || "Failed to recalculate score");
    });
  };

  return (
    <div className="flex gap-2 items-center flex-wrap">
      <Button variant="outline" size="sm" onClick={handleScore} disabled={isPending}>
        <RefreshCcw className="mr-1.5 h-3.5 w-3.5" /> Recalculate Score
      </Button>
      <Button variant="default" size="sm" onClick={handleEnrich} disabled={isPending}>
        <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Enrich Data
      </Button>
      <Link href={`/contacts/${contactId}/edit`}>
        <Button variant="secondary" size="sm" disabled={isPending}>
          <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
        </Button>
      </Link>
    </div>
  );
}
