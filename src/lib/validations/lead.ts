import { z } from "zod";

export const leadSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED"]).default("NEW"),
  source: z.string().optional(),
  score: z.coerce.number().min(0).max(100).default(0),
  ownerId: z.string().optional(),
  contactId: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
