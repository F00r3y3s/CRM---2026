"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { saveProviderBudgetAction } from "@/app/actions/enrichment";

interface EnrichmentConfigProps {
  providers: {
    id: string; // "APOLLO" | "HUNTER" | "ROCKETREACH"
    name: string;
    description: string;
    limit: number;
    usage: number;
    active: boolean;
  }[];
}

export function EnrichmentConfig({ providers }: EnrichmentConfigProps) {
  const [isPending, startTransition] = useTransition();

  const handleSaveBudget = (provider: string, limit: number) => {
    startTransition(async () => {
      const res = await saveProviderBudgetAction(provider, limit);
      if (res?.success) toast.success(`${provider} budget updated`);
      else toast.error("Failed to update budget", { description: res?.error });
    });
  };

  return (
    <div className="space-y-4">
      {providers.map((p, index) => (
        <div key={p.id} className="p-4 border rounded-md bg-card">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{index + 1}. {p.name}</span>
                {p.active ? (
                  <Badge variant="default" className="bg-green-600/10 text-green-600 hover:bg-green-600/20">Active</Badge>
                ) : (
                  <Badge variant="outline">Disabled</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
            </div>
          </div>
          
          <div className="bg-muted/30 p-3 rounded-md flex items-center justify-between">
            <div className="text-sm">
              <span className="text-muted-foreground">Current Usage:</span>
              <span className="ml-2 font-medium">{p.usage} credits</span>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Monthly Limit:</span>
              <Input 
                type="number" 
                defaultValue={p.limit} 
                className="w-24 h-8"
                onBlur={(e) => {
                  const val = Number(e.target.value);
                  if (val !== p.limit) {
                    handleSaveBudget(p.id, val);
                  }
                }}
                disabled={isPending}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
