"use server";

import { CompanyService, CompanyFilters } from "@/lib/services/company.service";
import { companySchema, CompanyInput } from "@/lib/validations/company";
import { createSafeAction } from "@/lib/safe-action";
import { revalidatePath } from "next/cache";

export const createCompany = createSafeAction(
  companySchema,
  async (data: CompanyInput, tenantId: string, userId: string) => {
    const company = await CompanyService.create(tenantId, userId, data);
    revalidatePath("/companies");
    return company;
  }
);

export async function updateCompany(id: string, data: Partial<CompanyInput>, tenantId: string, userId: string) {
  const company = await CompanyService.update(tenantId, userId, id, data);
  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
  return company;
}

export async function deleteCompany(id: string, tenantId: string, userId: string) {
  await CompanyService.delete(tenantId, userId, id);
  revalidatePath("/companies");
}

export async function getCompanies(tenantId: string, filters: CompanyFilters = {}) {
  return CompanyService.list(tenantId, filters);
}

export async function getCompany(id: string, tenantId: string) {
  return CompanyService.getById(tenantId, id);
}
