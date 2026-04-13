"use server";

import { PipelineService } from "@/lib/services/pipeline.service";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createPipeline(data: { name: string; isDefault?: boolean }, stages: { name: string; probability: number; sortOrder: number; color?: string }[]) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const pipeline = await PipelineService.create(session.user.tenantId, session.user.id, data, stages);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
  return pipeline;
}

export async function updatePipeline(id: string, data: { name?: string; isDefault?: boolean }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const pipeline = await PipelineService.update(session.user.tenantId, session.user.id, id, data);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
  return pipeline;
}

export async function addPipelineStage(pipelineId: string, data: { name: string; probability: number; sortOrder: number; color?: string }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const stage = await PipelineService.addStage(session.user.tenantId, session.user.id, pipelineId, data);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
  return stage;
}

export async function updatePipelineStage(stageId: string, data: { name?: string; probability?: number; sortOrder?: number; color?: string }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const stage = await PipelineService.updateStage(session.user.tenantId, session.user.id, stageId, data);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
  return stage;
}

export async function deletePipelineStage(stageId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await PipelineService.deleteStage(session.user.tenantId, session.user.id, stageId);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
}

export async function reorderPipelineStages(pipelineId: string, stageIds: string[]) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await PipelineService.reorderStages(session.user.tenantId, session.user.id, pipelineId, stageIds);
  revalidatePath("/settings/pipelines");
  revalidatePath("/deals");
}
