"use client";

import { useState } from "react";
import { createNote } from "@/app/actions/notes";
import { RichNoteEditor } from "@/components/crm/rich-note-editor";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

interface NoteFormProps {
  contactId?: string;
  companyId?: string;
  dealId?: string;
}

export function NoteForm({ contactId, companyId, dealId }: NoteFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nonce, setNonce] = useState(0); // Used to reset editor key to clear its state on submit

  const handleSave = async (htmlContent: string) => {
    if (!htmlContent || htmlContent === "<p></p>") return;
    setIsSubmitting(true);
    try {
      await createNote({ body: htmlContent, contactId, companyId, dealId });
      toast.success("Note added successfully");
      setNonce((prev) => prev + 1); // Reset the editor entirely
    } catch (error) {
      console.error("Failed to create note:", error);
      toast.error("Failed to add note");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-2">
      <RichNoteEditor 
        key={nonce} 
        onSave={handleSave} 
        isSaving={isSubmitting} 
      />
    </div>
  );
}
