"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { updateUserRoleAction } from "@/actions/team.action";

interface RoleChangerProps {
  targetUserId: string;
  currentRole: string;
  callerTenantId: string;
  callerRole: string;
  callerUserId: string;
  /** OWNER users cannot have their role changed */
  isOwner?: boolean;
  disabled?: boolean;
}

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Admin" },
  { value: "MANAGER", label: "Manager" },
  { value: "REP", label: "Sales Rep" },
];

export function RoleChanger({
  targetUserId,
  currentRole,
  callerTenantId,
  callerRole,
  callerUserId,
  isOwner = false,
  disabled = false,
}: RoleChangerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticRole, setOptimisticRole] = useState(currentRole);

  const isDisabled = disabled || isOwner || isPending;

  const handleRoleChange = (newRole: string | null) => {
    if (!newRole || newRole === optimisticRole) return;

    const previousRole = optimisticRole;
    // Optimistic update
    setOptimisticRole(newRole);

    startTransition(async () => {
      const result = await updateUserRoleAction(targetUserId, newRole, callerTenantId, callerRole, callerUserId);

      if (result.success) {
        toast.success("Role updated successfully.");
        router.refresh();
      } else {
        // Roll back optimistic update
        setOptimisticRole(previousRole);
        toast.error(result.error || "Failed to update role.");
      }
    });
  };

  if (isOwner) {
    return (
      <span className="inline-flex items-center rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 text-xs font-medium">
        Owner
      </span>
    );
  }

  return (
    <div className="relative flex items-center gap-1.5">
      {isPending && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground shrink-0" />}
      <Select value={optimisticRole} onValueChange={handleRoleChange} disabled={isDisabled}>
        <SelectTrigger className="h-7 w-[110px] text-xs border-dashed">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className="text-xs">
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
