"use server";

import { LeadService, LeadFilters } from "@/lib/services/lead.service";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const leadSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED"]).default("NEW"),
  source: z.string().optional(),
  score: z.coerce.number().min(0).max(100).default(0),
  ownerId: z.string().optional(),
  contactId: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export async function createLead(data: LeadInput) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const parsed = leadSchema.parse(data);
  const lead = await LeadService.create(session.user.tenantId, session.user.id, parsed);
  revalidatePath("/leads");
  return lead;
}

export async function updateLead(id: string, data: Partial<LeadInput>) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const lead = await LeadService.update(session.user.tenantId, session.user.id, id, data);
  revalidatePath("/leads");
  return lead;
}

export async function deleteLead(id: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await LeadService.delete(session.user.tenantId, session.user.id, id);
  revalidatePath("/leads");
}

export async function convertLeadToContact(leadId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const contact = await LeadService.convertToContact(session.user.tenantId, session.user.id, leadId);
  revalidatePath("/leads");
  revalidatePath("/contacts");
  return contact;
}

export async function claimLead(id: string) {
  const session = await auth();
  if (!session?.user?.tenantId || !session?.user?.id) throw new Error("Unauthorized");

  const lead = await LeadService.update(session.user.tenantId, session.user.id, id, { ownerId: session.user.id });
  revalidatePath("/leads");
  return lead;
}

export async function getLeads(tenantId: string, filters: LeadFilters = {}) {
  return LeadService.list(tenantId, filters);
}
