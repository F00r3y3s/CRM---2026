import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getActivities } from "@/app/actions/activities";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { columns } from "./columns";

interface ActivitiesPageProps {
  searchParams: Promise<{ type?: string; page?: string }>;
}

export default async function ActivitiesPage({ searchParams }: ActivitiesPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const params = await searchParams;
  const result = await getActivities(session.user.tenantId, {
    type: params.type,
    page: params.page ? parseInt(params.page) : 1,
  });

  return (
    <div className="h-full flex flex-col space-y-4">
      <PageHeader 
        title="Activities" 
        description="Track all interactions and tasks."
      />

      <DataTable columns={columns} data={result.data} />

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {result.data.length} of {result.total} activities</span>
          <span>Page {result.page} of {result.totalPages}</span>
        </div>
      )}
    </div>
  );
}
