"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Sparkles } from "lucide-react";
import Link from "next/link";
import { enrichCompanyAction } from "@/app/actions/enrichment";
import { toast } from "sonner";

interface CompanyActionsProps {
  companyId: string;
  tenantId: string;
}

export function CompanyActions({ companyId, tenantId }: CompanyActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleEnrich = () => {
    startTransition(async () => {
      toast.info("Company Enrichment started...");
      const res = await enrichCompanyAction(tenantId, companyId);
      if (res.success) toast.success("Enrichment queued successfully. Details will update shortly.");
      else toast.error(res.error || "Failed to start enrichment");
    });
  };

  return (
    <div className="flex gap-2 items-center flex-wrap">
      <Button variant="default" size="sm" onClick={handleEnrich} disabled={isPending}>
        <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Enrich Data
      </Button>
      <Link href={`/companies/${companyId}/edit`}>
        <Button variant="secondary" size="sm" disabled={isPending}>
          <Edit className="mr-1.5 h-3.5 w-3.5" /> Edit
        </Button>
      </Link>
    </div>
  );
}
