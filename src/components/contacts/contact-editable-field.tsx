"use client";

import { InlineEdit } from "@/components/ui/inline-edit";
import { updateContact } from "@/app/actions/contacts";

interface ContactEditableFieldProps {
  contactId: string;
  tenantId: string;
  userId: string;
  field: "phone" | "email" | "title" | "firstName" | "lastName";
  initialValue: string | number | null | undefined;
  type?: "text" | "number" | "email";
  className?: string;
}

export function ContactEditableField({ 
  contactId, tenantId, userId, field, initialValue, type = "text", className 
}: ContactEditableFieldProps) {
  const handleSave = async (val: string) => {
    await updateContact(contactId, { [field]: val }, tenantId, userId);
  };

  return (
    <InlineEdit 
      initialValue={initialValue || ""} 
      onSave={handleSave} 
      type={type} 
      className={className}
    />
  );
}
