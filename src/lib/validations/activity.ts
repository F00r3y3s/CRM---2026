import { z } from "zod";

export const activitySchema = z.object({
  type: z.enum(["CALL", "EMAIL", "MEETING", "TASK"]),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().optional(),
  direction: z.enum(["INBOUND", "OUTBOUND", "NONE"]).default("NONE"),
  duration: z.coerce.number().optional(),
  date: z.coerce.date().default(() => new Date()),
  contactId: z.string().optional(),
  companyId: z.string().optional(),
  dealId: z.string().optional(),
});

export type ActivityInput = z.infer<typeof activitySchema>;
