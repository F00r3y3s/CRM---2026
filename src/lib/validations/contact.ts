import { z } from "zod";

export const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional(),
  title: z.string().optional(),
  linkedinUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  companyId: z.string().optional(),
  ownerId: z.string().optional(),
  source: z.string().optional(),
  customFields: z.record(z.string(), z.unknown()).optional(),
  lifecycleStage: z.enum([
    "SUBSCRIBER",
    "LEAD",
    "MQL",
    "SQL",
    "OPPORTUNITY",
    "CUSTOMER",
    "EVANGELIST",
  ]).default("SUBSCRIBER"),
});

export const updateContactSchema = contactSchema.partial();

export type ContactInput = z.infer<typeof contactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
