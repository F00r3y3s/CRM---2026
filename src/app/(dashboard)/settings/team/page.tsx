import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { systemPrisma } from "@/lib/db/rls-prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InviteUserForm } from "@/components/settings/invite-user-form";
import { RoleChanger } from "@/components/settings/role-changer";
import { hasPermission } from "@/lib/rbac";
import { UserRole } from "@prisma/client";

// Semantic role badge colors per UX-DR7
function RoleBadge({ role }: { role: UserRole }) {
  const styles: Record<UserRole, string> = {
    OWNER: "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700",
    ADMIN: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-700",
    MANAGER: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700",
    REP: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700",
  };
  const labels: Record<UserRole, string> = {
    OWNER: "Owner", ADMIN: "Admin", MANAGER: "Manager", REP: "Sales Rep",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[role]}`}>
      {labels[role]}
    </span>
  );
}

export default async function TeamSettingsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const { tenantId, role: callerRole } = session.user;
  const canManageTeam = hasPermission(callerRole, "team:manage");

  // Use systemPrisma — User queries here are admin-level reads for the settings page
  const users = await systemPrisma.user.findMany({
    where: { tenantId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Team Members</CardTitle>
          <CardDescription className="mt-1">
            {users.length} member{users.length !== 1 ? "s" : ""} in your workspace.
            {!canManageTeam && " Contact an Admin to invite new members or change roles."}
          </CardDescription>
        </div>
        <InviteUserForm tenantId={tenantId} callerRole={callerRole} />
      </CardHeader>

      <CardContent>
        {/* Header row */}
        <div className="grid grid-cols-[1fr_1fr_140px_80px_80px] gap-4 text-xs font-medium text-muted-foreground border-b pb-2 mb-2 px-1">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Joined</span>
        </div>

        <div className="divide-y divide-border">
          {users.map((user) => (
            <div
              key={user.id}
              className="grid grid-cols-[1fr_1fr_140px_80px_80px] gap-4 items-center py-3 px-1 hover:bg-muted/40 rounded-lg transition-colors"
            >
              <span className="font-medium text-sm truncate">{user.name || "—"}</span>
              <span className="text-sm text-muted-foreground truncate">{user.email}</span>

              {/* Role — RoleChanger for editable rows, RoleBadge for Owner */}
              <div>
                {canManageTeam && user.role !== UserRole.OWNER ? (
                  <RoleChanger
                    targetUserId={user.id}
                    currentRole={user.role}
                    callerTenantId={tenantId}
                    callerRole={callerRole}
                    callerUserId={session.user.id}
                    isOwner={false}
                  />
                ) : (
                  <RoleBadge role={user.role} />
                )}
              </div>

              {/* Active status */}
              <Badge
                variant={user.isActive ? "default" : "destructive"}
                className="text-xs w-fit"
              >
                {user.isActive ? "Active" : "Inactive"}
              </Badge>

              {/* Joined date */}
              <span className="text-xs text-muted-foreground">
                {new Date(user.createdAt).toISOString().split('T')[0]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
