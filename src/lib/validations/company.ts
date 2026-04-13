import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  domain: z.string().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
  linkedinUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export type CompanyInput = z.infer<typeof companySchema>;
