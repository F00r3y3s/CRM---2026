"use client";

import { Button } from "@/components/ui/button";
import { ActivityForm } from "@/components/activities/activity-form";
import { Activity } from "lucide-react";

interface LogActivityButtonProps {
  contactId?: string;
  dealId?: string;
  companyId?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}

export function LogActivityButton({ contactId, dealId, companyId, variant = "outline", size = "sm" }: LogActivityButtonProps) {
  return (
    <ActivityForm
      contactId={contactId}
      dealId={dealId}
      companyId={companyId}
      trigger={
        <Button variant={variant} size={size}>
          <Activity className="mr-2 h-4 w-4" /> Log Activity
        </Button>
      }
    />
  );
}
