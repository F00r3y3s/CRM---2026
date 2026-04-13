"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { getPendingApprovalsAction, approveDraftAction, rejectDraftAction } from "@/app/actions/emailDraftActions";
import { toast } from "sonner";
import { CheckCircle, XCircle, Mail, User } from "lucide-react";

type PendingDraft = {
  id: string;
  subject: string;
  body: string;
  toEmail: string;
  submittedAt: Date | null;
  author: { name: string | null; email: string | null };
};

export function PendingApprovalsPanel() {
  const [drafts, setDrafts] = useState<PendingDraft[]>([]);
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  const loadDrafts = () => {
    startTransition(async () => {
      const result = await getPendingApprovalsAction();
      if (result.success && result.data) {
        setDrafts(result.data as PendingDraft[]);
      }
    });
  };

  useEffect(() => { loadDrafts(); }, []);

  const handleApprove = async (draftId: string) => {
    const result = await approveDraftAction(draftId);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Draft approved and queued for dispatch.");
    loadDrafts();
  };

  const handleReject = async (draftId: string) => {
    const note = rejectionNotes[draftId] || "";
    if (!note.trim()) {
      toast.error("Please provide a rejection note.");
      return;
    }
    const result = await rejectDraftAction(draftId, note);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Draft rejected with feedback.");
    loadDrafts();
  };

  if (drafts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
        <CheckCircle className="h-8 w-8 opacity-40" />
        <p className="text-sm">No pending approvals.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Pending Approvals ({drafts.length})</h3>
      {drafts.map((draft) => (
        <Card key={draft.id} className="border-l-4 border-l-amber-400">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">{draft.subject}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Mail className="h-3 w-3" />
                  <span>To: {draft.toEmail}</span>
                </CardDescription>
                <CardDescription className="flex items-center gap-2">
                  <User className="h-3 w-3" />
                  <span>From: {draft.author.name ?? draft.author.email}</span>
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-amber-600 border-amber-400 shrink-0">
                Pending Review
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-md bg-muted p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
              {draft.body}
            </div>
            <Textarea
              placeholder="Rejection note (required to reject)..."
              rows={2}
              value={rejectionNotes[draft.id] ?? ""}
              onChange={(e) =>
                setRejectionNotes((prev) => ({ ...prev, [draft.id]: e.target.value }))
              }
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                className="text-destructive border-destructive hover:bg-destructive/10"
                onClick={() => handleReject(draft.id)}
                disabled={isPending}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Reject
              </Button>
              <Button
                size="sm"
                onClick={() => handleApprove(draft.id)}
                disabled={isPending}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve & Queue
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
