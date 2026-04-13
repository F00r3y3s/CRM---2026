"use client";

import { useState, useTransition } from "react";
import { generateClientBriefingAction } from "@/app/actions/briefingActions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, FileText } from "lucide-react";

interface ClientBriefingPanelProps {
  contactId: string;
  contactName: string;
}

export function ClientBriefingPanel({ contactId, contactName }: ClientBriefingPanelProps) {
  const [brief, setBrief] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    setError(null);
    setBrief("");

    startTransition(async () => {
      const result = await generateClientBriefingAction(contactId);

      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }

      if (result.success && result.output) {
        setBrief(result.output);
      }
    });
  };

  return (
    <Card className="border-indigo-200/40">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-indigo-500" />
            Client Briefing
          </CardTitle>
          <div className="flex items-center gap-2">
            {brief && (
              <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-400">
                AI Generated
              </Badge>
            )}
            <Button
              size="sm"
              variant={brief ? "outline" : "default"}
              onClick={handleGenerate}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  {brief ? "Regenerate" : "Generate Brief"}
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
        {!brief && !isPending && !error && (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-2">
            <Sparkles className="h-8 w-8 opacity-30" />
            <p className="text-sm text-center max-w-xs">
              Click <strong>Generate Brief</strong> to get an AI-synthesized summary of everything we know about {contactName}.
            </p>
          </div>
        )}
        {(brief || isPending) && (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {/* Render streamed markdown as pre-formatted text — a full MDX renderer can be wired here in Epic 4 */}
            <pre className="whitespace-pre-wrap text-sm font-sans leading-relaxed bg-muted rounded-md p-4 overflow-y-auto max-h-[600px]">
              {brief}
              {isPending && <span className="animate-pulse">▋</span>}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
