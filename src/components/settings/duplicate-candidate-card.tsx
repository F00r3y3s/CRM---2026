"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { dismissDuplicateAction, mergeDuplicateAction } from "@/app/actions/deduplication";
import { toast } from "sonner";

interface DuplicateCandidateCardProps {
  candidateId: string;
  matchType: string;
  confidence: number;
  entityA: any;
  entityB: any;
}

export function DuplicateCandidateCard({ candidateId, matchType, confidence, entityA, entityB }: DuplicateCandidateCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleMerge = () => {
    startTransition(async () => {
      // Keep entityA, merge entityB into it
      const res = await mergeDuplicateAction(entityA.id, entityB.id);
      if (res?.success) {
        toast.success("Records merged successfully");
      } else {
        toast.error("Failed to merge", { description: res?.error });
      }
    });
  };

  const handleDismiss = () => {
    startTransition(async () => {
      await dismissDuplicateAction(candidateId);
      toast.success("Candidate dismissed");
    });
  };

  return (
    <Card className="mb-4 shadow-sm">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <Badge variant="outline" className="mb-2 bg-muted/50">
              {matchType} ({(confidence * 100).toFixed(0)}% Match)
            </Badge>
            <p className="text-sm text-muted-foreground">
              These two records look very similar. Would you like to merge them?
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDismiss}
              disabled={isPending}
            >
              <X className="w-4 h-4 mr-2" />
              Not Duplicates
            </Button>
            <Button
              size="sm"
              onClick={handleMerge}
              disabled={isPending}
            >
              <Check className="w-4 h-4 mr-2" />
              Merge Them
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border rounded-lg overflow-hidden text-sm">
          {/* Entity A */}
          <div className="p-4 bg-muted/30 border-r">
            <div className="font-medium mb-1 truncate">
              {entityA.firstName} {entityA.lastName} {entityA.name ? entityA.name : ""}
            </div>
            <div className="text-muted-foreground mb-3 truncate">{entityA.email || entityA.domain || "No Email"}</div>
            <div className="space-y-1">
              {entityA.phone && <div className="text-xs">Phone: {entityA.phone}</div>}
              {entityA.title && <div className="text-xs">Title: {entityA.title}</div>}
              {entityA.linkedinUrl && <div className="text-xs truncate">LinkedIn: {entityA.linkedinUrl}</div>}
            </div>
          </div>
          
          {/* Entity B */}
          <div className="p-4 bg-muted/30">
            <div className="font-medium mb-1 truncate">
              {entityB.firstName} {entityB.lastName} {entityB.name ? entityB.name : ""}
            </div>
            <div className="text-muted-foreground mb-3 truncate">{entityB.email || entityB.domain || "No Email"}</div>
            <div className="space-y-1">
              {entityB.phone && <div className="text-xs">Phone: {entityB.phone}</div>}
              {entityB.title && <div className="text-xs">Title: {entityB.title}</div>}
              {entityB.linkedinUrl && <div className="text-xs truncate">LinkedIn: {entityB.linkedinUrl}</div>}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
