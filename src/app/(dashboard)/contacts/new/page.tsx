import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { createContact } from "@/app/actions/contacts";
import { PageHeader } from "@/components/ui/page-header";
import { ContactForm } from "@/components/contacts/contact-form";

export default async function NewContactPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);

  const [companies, users] = await Promise.all([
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
    <div className="h-full flex flex-col space-y-4 max-w-3xl">
      <PageHeader 
        title="Add Contact" 
        description="Create a new contact record."
      />
      <ContactForm 
        companies={companies}
        users={users}
        onSubmit={createContact}
        mode="create"
      />
    </div>
  );
}
