import { z } from "zod";

export const dealSchema = z.object({
  title: z.string().min(1, "Title is required"),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().default("USD"),
  expectedClose: z.date().optional(),
  pipelineId: z.string().min(1, "Pipeline is required"),
  stageId: z.string().min(1, "Stage is required"),
  companyId: z.string().optional(),
  contactId: z.string().optional(),
  ownerId: z.string().optional(),
  status: z.enum(["OPEN", "WON", "LOST"]).default("OPEN"),
});

export type DealInput = z.infer<typeof dealSchema>;
