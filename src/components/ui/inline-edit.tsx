"use client";

import * as React from "react";
import { useState, useRef, useTransition, useOptimistic, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface InlineEditProps {
  initialValue: string | number;
  onSave: (value: string) => Promise<any>;
  type?: "text" | "number" | "email";
  className?: string;
  formatValue?: (value: string | number) => React.ReactNode;
}

export function InlineEdit({ initialValue, onSave, type = "text", className, formatValue }: InlineEditProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue?.toString() || "");
  const [optimisticValue, addOptimisticValue] = useOptimistic(value);
  const [isPending, startTransition] = useTransition();
  const [showSuccess, setShowSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
     setValue(initialValue?.toString() || "");
  }, [initialValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (value === initialValue?.toString()) {
      setIsEditing(false);
      return;
    }

    startTransition(async () => {
      addOptimisticValue(value);
      setIsEditing(false);
      try {
        await onSave(value);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
      } catch (err) {
        setValue(initialValue?.toString() || "");
        toast.error("Failed to update");
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      setValue(initialValue?.toString() || "");
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <Input
        ref={inputRef}
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn("h-7 py-1 px-2 cursor-text transition-all", className)}
      />
    );
  }

  const displayValue = formatValue ? formatValue(optimisticValue) : optimisticValue;

  return (
    <span
      onClick={() => setIsEditing(true)}
      className={cn(
        "group cursor-pointer hover:bg-muted relative duration-200 block border border-transparent rounded-[4px] px-1 -mx-1",
        !optimisticValue ? "opacity-50 italic" : "opacity-100",
        isPending && "animate-pulse opacity-70",
        className
      )}
      title="Click to edit"
    >
      {optimisticValue ? displayValue : "Click to set"}
      {showSuccess && (
         <CheckCircle2 className="absolute right-[-20px] top-1/2 -translate-y-1/2 w-4 h-4 text-green-500 animate-in fade-in zoom-in" />
      )}
    </span>
  );
}
