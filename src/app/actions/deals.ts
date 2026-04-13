"use server";

import { DealService, DealFilters } from "@/lib/services/deal.service";
import { PipelineService } from "@/lib/services/pipeline.service";
import { dealSchema, DealInput } from "@/lib/validations/deal";
import { createSafeAction } from "@/lib/safe-action";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";

export const createDeal = createSafeAction(
  dealSchema,
  async (data: DealInput, tenantId: string, userId: string) => {
    const deal = await DealService.create(tenantId, userId, data);
    revalidatePath("/deals");
    return deal;
  }
);

export async function updateDeal(id: string, data: Partial<DealInput>, tenantId: string, userId: string) {
  const deal = await DealService.update(tenantId, userId, id, data);
  revalidatePath("/deals");
  revalidatePath(`/deals/${id}`);
  return deal;
}

export async function updateDealStage(id: string, stageId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  const deal = await DealService.moveDeal(session.user.tenantId, session.user.id, id, stageId);
  revalidatePath("/deals");
  return deal;
}

export async function deleteDeal(id: string, tenantId: string, userId: string) {
  await DealService.delete(tenantId, userId, id);
  revalidatePath("/deals");
}

export async function getPipelines(tenantId: string) {
  return PipelineService.list(tenantId);
}

export async function getDeals(tenantId: string, pipelineId?: string) {
  const result = await DealService.list(tenantId, { pipelineId, limit: 200 });
  return result.data;
}

export async function getDeal(id: string, tenantId: string) {
  return DealService.getById(tenantId, id);
}
