import { getContacts } from "@/app/actions/contacts";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { columns } from "./columns";
import { ContactsDataTable } from "@/components/contacts/contacts-data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/shared/search-input";
import { ContactFilters } from "@/components/contacts/contact-filters";
import { withTenant } from "@/lib/db/rls-prisma";

interface ContactsPageProps {
  searchParams: Promise<{ search?: string; lifecycleStage?: string; ownerId?: string; source?: string; page?: string }>;
}

export default async function ContactsPage({ searchParams }: ContactsPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const params = await searchParams;
  let result = { data: [], total: 0, page: 1, limit: 10, totalPages: 0 };
  let users: any[] = [];

  try {
    const db = withTenant(session.user.tenantId);
    [result, users] = await Promise.all([
      getContacts(session.user.tenantId, {
        search: params.search,
        lifecycleStage: params.lifecycleStage,
        ownerId: params.ownerId,
        source: params.source,
        page: params.page ? parseInt(params.page) : 1,
      }),
      db.user.findMany({
        where: { isActive: true },
        select: { id: true, name: true },
      })
    ]);
  } catch (error) {
    console.error("[ContactsPage] Failed to fetch contacts:", error);
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <PageHeader 
        title="Contacts" 
        description="Manage your people and relationships."
        action={
          <Button render={<Link href="/contacts/new" />}>
            <Plus className="mr-2 h-4 w-4" /> Add Contact
          </Button>
        }
      />
      
      <div className="flex items-center gap-4 flex-wrap">
        <SearchInput placeholder="Search contacts..." />
        <ContactFilters owners={users} />
      </div>

      <ContactsDataTable 
        columns={columns} 
        data={result.data} 
        tenantId={session.user.tenantId} 
        pageCount={result.totalPages}
        pageIndex={result.page - 1}
      />
      
      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {result.data.length} of {result.total} contacts</span>
          <span>Page {result.page} of {result.totalPages}</span>
        </div>
      )}
    </div>
  );
}
