import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getPipelines, createDeal } from "@/app/actions/deals";
import { withTenant } from "@/lib/db/rls-prisma";
import { PageHeader } from "@/components/ui/page-header";
import { DealForm } from "@/components/deals/deal-form";

export default async function NewDealPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);

  const [pipelines, contacts, companies, users] = await Promise.all([
    getPipelines(session.user.tenantId),
    db.contact.findMany({
      where: { isDeleted: false },
      select: { id: true, firstName: true, lastName: true },
      orderBy: { firstName: "asc" },
    }),
    db.company.findMany({
      where: { isDeleted: false },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    db.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="h-full flex flex-col space-y-6 max-w-3xl">
      <PageHeader
        title="New Deal"
        description="Create a new deal in your pipeline."
      />
      <DealForm
        pipelines={pipelines as any}
        contacts={contacts}
        companies={companies}
        users={users}
        onSubmit={createDeal as any}
        mode="create"
      />
    </div>
  );
}
