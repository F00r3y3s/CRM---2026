"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { createEmailDraftAction, submitDraftForApprovalAction } from "@/app/actions/emailDraftActions";
import { toast } from "sonner";
import { Send, Save } from "lucide-react";

const DraftSchema = z.object({
  toEmail: z.string().email("Valid email required"),
  subject: z.string().min(1, "Subject required"),
  body: z.string().min(1, "Body required"),
});

type DraftForm = z.infer<typeof DraftSchema>;

interface EmailDraftComposerProps {
  contactId?: string;
  dealId?: string;
  onSuccess?: () => void;
}

export function EmailDraftComposer({ contactId, dealId, onSuccess }: EmailDraftComposerProps) {
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<DraftForm>({ resolver: zodResolver(DraftSchema), mode: "onChange" });

  const handleSaveDraft = handleSubmit(async (data) => {
    setIsSubmitting(true);
    const result = await createEmailDraftAction({ ...data, contactId, dealId });
    setIsSubmitting(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    setSavedDraftId(result.data!.id);
    toast.success("Draft saved successfully.");
  });

  const handleSubmitForApproval = async () => {
    if (!savedDraftId) {
      toast.error("Please save the draft first.");
      return;
    }
    setIsSubmitting(true);
    const result = await submitDraftForApprovalAction(savedDraftId);
    setIsSubmitting(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Draft submitted for manager approval.");
    reset();
    setSavedDraftId(null);
    onSuccess?.();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Compose Email</CardTitle>
        <CardDescription>
          Drafts require manager approval before dispatch.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="toEmail">To</Label>
          <Input id="toEmail" placeholder="recipient@company.com" {...register("toEmail")} />
          {errors.toEmail && <p className="text-xs text-destructive">{errors.toEmail.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="subject">Subject</Label>
          <Input id="subject" placeholder="Email subject" {...register("subject")} />
          {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="body">Message</Label>
          <Textarea id="body" placeholder="Write your message..." rows={8} {...register("body")} />
          {errors.body && <p className="text-xs text-destructive">{errors.body.message}</p>}
        </div>
      </CardContent>
      <CardFooter className="gap-2 justify-end">
        <Button
          variant="outline"
          onClick={handleSaveDraft}
          disabled={isSubmitting || !isValid}
        >
          <Save className="h-4 w-4 mr-2" />
          Save Draft
        </Button>
        <Button
          onClick={handleSubmitForApproval}
          disabled={isSubmitting || !savedDraftId}
        >
          <Send className="h-4 w-4 mr-2" />
          Submit for Approval
        </Button>
      </CardFooter>
    </Card>
  );
}
