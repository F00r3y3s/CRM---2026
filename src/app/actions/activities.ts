"use server";

import { ActivityService, ActivityFilters } from "@/lib/services/activity.service";
import { activitySchema, ActivityInput } from "@/lib/validations/activity";
import { createSafeAction } from "@/lib/safe-action";
import { revalidatePath } from "next/cache";

export const createActivity = createSafeAction(
  activitySchema,
  async (data: ActivityInput, tenantId: string, userId: string) => {
    const activity = await ActivityService.create(tenantId, userId, data);

    if (data.contactId) revalidatePath(`/contacts/${data.contactId}`);
    if (data.companyId) revalidatePath(`/companies/${data.companyId}`);
    if (data.dealId) revalidatePath(`/deals/${data.dealId}`);
    revalidatePath("/activities");
    revalidatePath("/dashboard");

    return activity;
  }
);

export async function getActivities(tenantId: string, filters: ActivityFilters = {}) {
  return ActivityService.list(tenantId, filters);
}

export async function getUpcomingTasks(tenantId: string, userId?: string) {
  return ActivityService.getUpcomingTasks(tenantId, userId);
}

export async function getOverdueTasks(tenantId: string, userId?: string) {
  return ActivityService.getOverdueTasks(tenantId, userId);
}
