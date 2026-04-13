"use server";

import { ContactService, ContactFilters } from "@/lib/services/contact.service";
import { contactSchema, ContactInput } from "@/lib/validations/contact";
import { createSafeAction } from "@/lib/safe-action";
import { revalidatePath } from "next/cache";

export const createContact = createSafeAction(
  contactSchema,
  async (data: ContactInput, tenantId: string, userId: string) => {
    const contact = await ContactService.create(tenantId, userId, data);
    revalidatePath("/contacts");
    return contact;
  }
);

export async function updateContact(id: string, data: Partial<ContactInput>, tenantId: string, userId: string) {
  const contact = await ContactService.update(tenantId, userId, id, data);
  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
  return contact;
}

export async function deleteContact(id: string, tenantId: string, userId: string) {
  await ContactService.delete(tenantId, userId, id);
  revalidatePath("/contacts");
}

export async function getContacts(tenantId: string, filters: ContactFilters = {}) {
  return ContactService.list(tenantId, filters);
}

export async function getContact(id: string, tenantId: string) {
  return ContactService.getById(tenantId, id);
}
