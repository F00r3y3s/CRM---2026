"use server";

import { TagService } from "@/lib/services/tag.service";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getTags() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  return TagService.list(session.user.tenantId);
}

export async function createTag(data: { name: string; color?: string }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  const tag = await TagService.create(session.user.tenantId, session.user.id, data);
  revalidatePath("/settings/tags");
  return tag;
}

export async function updateTag(id: string, data: { name?: string; color?: string }) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  const tag = await TagService.update(session.user.tenantId, session.user.id, id, data);
  revalidatePath("/settings/tags");
  return tag;
}

export async function deleteTag(id: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  await TagService.delete(session.user.tenantId, session.user.id, id);
  revalidatePath("/settings/tags");
}

export async function addTagToEntity(tagId: string, entityType: string, entityId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  const association = await TagService.addAssociation(session.user.tenantId, session.user.id, tagId, entityType, entityId);
  if (entityType === "Contact") revalidatePath(`/contacts/${entityId}`);
  if (entityType === "Company") revalidatePath(`/companies/${entityId}`);
  if (entityType === "Deal") revalidatePath(`/deals/${entityId}`);
  return association;
}

export async function removeTagFromEntity(tagId: string, entityType: string, entityId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");
  await TagService.removeAssociation(session.user.tenantId, session.user.id, tagId, entityType, entityId);
  if (entityType === "Contact") revalidatePath(`/contacts/${entityId}`);
  if (entityType === "Company") revalidatePath(`/companies/${entityId}`);
  if (entityType === "Deal") revalidatePath(`/deals/${entityId}`);
}
