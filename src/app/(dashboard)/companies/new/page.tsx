import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createCompany } from "@/app/actions/companies";
import { PageHeader } from "@/components/ui/page-header";
import { CompanyForm } from "@/components/companies/company-form";

export default async function NewCompanyPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  return (
    <div className="h-full flex flex-col space-y-4 max-w-3xl">
      <PageHeader 
        title="Add Company" 
        description="Create a new company record."
      />
      <CompanyForm
        onSubmit={createCompany}
        mode="create"
      />
    </div>
  );
}
