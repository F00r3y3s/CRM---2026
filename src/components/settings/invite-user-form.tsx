"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, UserPlus } from "lucide-react";
import { inviteUserAction } from "@/actions/team.action";
import { hasPermission } from "@/lib/rbac";

interface InviteUserFormProps {
  tenantId: string;
  callerRole: string;
}

export function InviteUserForm({ tenantId, callerRole }: InviteUserFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState("REP");

  const canInvite = hasPermission(callerRole, "team:manage");

  if (!canInvite) return null;

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      // Reset role to default Sales Rep when closing the dialog
      setSelectedRole("REP");
    }
  };

  const handleRoleChange = (value: string | null) => {
    if (value) {
      setSelectedRole(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get("email") as string,
      name: formData.get("name") as string,
      role: selectedRole,
    };

    const result = await inviteUserAction(data, tenantId, callerRole);

    setIsSubmitting(false);

    if (result.success) {
      toast.success(`${data.name} has been invited to the workspace.`);
      setOpen(false);
      setSelectedRole("REP"); // Explicitly reset on success too
      router.refresh();
    } else {
      toast.error(result.error || "Failed to send invite.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button size="sm">
            <UserPlus className="me-2 h-4 w-4" />
            Invite User
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>
            Add a new member to your workspace. They&apos;ll receive a temporary password to get started.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="invite-name">Full Name</Label>
            <Input id="invite-name" name="name" placeholder="Ahmed Al-Rashidi" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invite-email">Email Address</Label>
            <Input id="invite-email" name="email" type="email" placeholder="colleague@company.com" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invite-role">Role</Label>
            <Select value={selectedRole} onValueChange={handleRoleChange} name="role">
              <SelectTrigger id="invite-role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Admin</span>
                    <span className="text-xs text-muted-foreground">Full access, team management, billing</span>
                  </div>
                </SelectItem>
                <SelectItem value="MANAGER">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Manager</span>
                    <span className="text-xs text-muted-foreground">Pipeline visibility, reporting, lead assignment</span>
                  </div>
                </SelectItem>
                <SelectItem value="REP">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Sales Rep</span>
                    <span className="text-xs text-muted-foreground">Assigned deals and contacts only</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
              Send Invite
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
