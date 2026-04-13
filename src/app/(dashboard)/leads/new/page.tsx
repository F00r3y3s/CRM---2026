import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { createLead } from "@/app/actions/leads";
import { PageHeader } from "@/components/ui/page-header";
import { LeadForm } from "@/components/leads/lead-form";

export default async function NewLeadPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);

  const [users, contacts] = await Promise.all([
    db.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
    }),
    db.contact.findMany({
      where: { isDeleted: false },
      select: { id: true, firstName: true, lastName: true },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return (
    <div className="h-full flex flex-col space-y-6 max-w-2xl">
      <PageHeader
        title="New Lead"
        description="Create a new lead to track."
      />
      <LeadForm
        users={users}
        contacts={contacts}
        onSubmit={createLead as any}
        mode="create"
      />
    </div>
  );
}
