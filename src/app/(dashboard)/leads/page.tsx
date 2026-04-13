import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLeads } from "@/app/actions/leads";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { LeadsClient } from "./leads-client";

interface LeadsPageProps {
  searchParams: Promise<{ status?: string; pool?: string; page?: string; leadId?: string }>;
}

export default async function LeadsPage({ searchParams }: LeadsPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) redirect("/login");

  const params = await searchParams;
  
  let ownerIdFilter: string | undefined = undefined;
  if (params.pool === "unassigned") ownerIdFilter = null as unknown as string;
  else if (params.pool === "mine") ownerIdFilter = session.user.id;

  let result;
  try {
    result = await getLeads(session.user.tenantId, {
      status: params.status,
      ownerId: ownerIdFilter === null ? null as any : ownerIdFilter,
      page: params.page ? parseInt(params.page) : 1,
      limit: 100,
    });
  } catch (error) {
    console.error("LeadsPage: Failed to fetch leads", error);
    result = { data: [], total: 0, page: 1, limit: 100, totalPages: 0 };
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <PageHeader 
        title="Leads Inbox" 
        description="Manage, claim, and qualify inbound leads."
        action={
          <Button render={<Link href="/leads/new" />}>
            <Plus className="mr-2 h-4 w-4" /> Add Lead
          </Button>
        }
      />

      <div className="flex space-x-2 mb-2 px-1">
         <Button variant={!params.pool ? "secondary" : "ghost"} size="sm" render={<Link href="/leads" />}>
           All Leads
         </Button>
         <Button variant={params.pool === "unassigned" ? "secondary" : "ghost"} size="sm" render={<Link href="/leads?pool=unassigned" />}>
           Shared Pool
         </Button>
         <Button variant={params.pool === "mine" ? "secondary" : "ghost"} size="sm" render={<Link href="/leads?pool=mine" />}>
           My Leads
         </Button>
      </div>

      <LeadsClient data={result.data as any} currentUserId={session.user.id} />

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground px-2">
          <span>Showing {result.data.length} of {result.total} leads</span>
          <span>Page {result.page} of {result.totalPages}</span>
        </div>
      )}
    </div>
  );
}
