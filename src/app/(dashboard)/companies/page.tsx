import { getCompanies } from "@/app/actions/companies";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/shared/search-input";

import { CompaniesDataTable } from "@/components/companies/companies-data-table";

interface CompaniesPageProps {
  searchParams: Promise<{ search?: string; industry?: string; page?: string }>;
}

export default async function CompaniesPage({ searchParams }: CompaniesPageProps) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const params = await searchParams;
  let result = { data: [], total: 0, page: 1, limit: 20, totalPages: 0 };

  try {
    result = await getCompanies(session.user.tenantId, {
      search: params.search,
      industry: params.industry,
      page: params.page ? parseInt(params.page) : 1,
    });
  } catch (error) {
    console.error("[CompaniesPage] Failed to fetch companies:", error);
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <PageHeader 
        title="Companies" 
        description="Manage organizations and accounts."
        action={
          <Button render={<Link href="/companies/new" />}>
            <Plus className="mr-2 h-4 w-4" /> Add Company
          </Button>
        }
      />

      <div className="flex items-center gap-4">
        <SearchInput placeholder="Search companies..." />
      </div>

      <CompaniesDataTable 
        columns={columns} 
        data={result.data} 
        pageCount={result.totalPages}
        pageIndex={result.page - 1}
      />

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {result.data.length} of {result.total} companies</span>
          <span>Page {result.page} of {result.totalPages}</span>
        </div>
      )}
    </div>
  );
}
