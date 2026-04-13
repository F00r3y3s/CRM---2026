import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { withTenant } from "@/lib/db/rls-prisma";
import { updateContact } from "@/app/actions/contacts";
import { PageHeader } from "@/components/ui/page-header";
import { ContactForm } from "@/components/contacts/contact-form";
import { ContactInput } from "@/lib/validations/contact";

export default async function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const db = withTenant(session.user.tenantId);
  const resolvedParams = await params;
  
  const contact = await db.contact.findFirst({
    where: { id: resolvedParams.id, isDeleted: false },
  });
  
  if (!contact) return notFound();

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

  const handleUpdate = async (data: ContactInput) => {
    "use server";
    const s = await auth();
    if (!s?.user?.tenantId) throw new Error("Unauthorized");
    return updateContact(resolvedParams.id, data, s.user.tenantId, s.user.id);
  };

  return (
    <div className="h-full flex flex-col space-y-4 max-w-3xl">
      <PageHeader 
        title="Edit Contact" 
        description={`Editing ${contact.firstName} ${contact.lastName}`}
      />
      <ContactForm
        initialData={{
          id: contact.id,
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email || "",
          phone: contact.phone || "",
          title: contact.title || "",
          linkedinUrl: contact.linkedinUrl || "",
          companyId: contact.companyId || undefined,
          ownerId: contact.ownerId || undefined,
          source: contact.source || undefined,
          lifecycleStage: contact.lifecycleStage as any,
        }}
        companies={companies}
        users={users}
        onSubmit={handleUpdate}
        mode="edit"
      />
    </div>
  );
}
