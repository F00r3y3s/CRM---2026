"use client";

import { InlineEdit } from "@/components/ui/inline-edit";
import { updateDeal } from "@/app/actions/deals";

interface DealEditableFieldProps {
  dealId: string;
  tenantId: string;
  userId: string;
  field: "title" | "value";
  initialValue: string | number | null | undefined;
  type?: "text" | "number" | "email";
  className?: string;
}

export function DealEditableField({ 
  dealId, tenantId, userId, field, initialValue, type = "text", className 
}: DealEditableFieldProps) {
  const handleSave = async (val: string) => {
    let parsedVal: string | number = val;
    if (field === "value") {
      parsedVal = parseFloat(val);
      if (isNaN(parsedVal)) return;
    }
    await updateDeal(dealId, { [field]: parsedVal }, tenantId, userId);
  };

  // Internal formatting logic: automatically format 'value' field
  const internalFormat = (val: string | number) => {
    if (field === "value" && val) {
      return Number(val).toLocaleString();
    }
    return val;
  };

  return (
    <InlineEdit 
      initialValue={initialValue || ""} 
      onSave={handleSave} 
      type={type} 
      className={className}
      formatValue={internalFormat}
    />
  );
}
