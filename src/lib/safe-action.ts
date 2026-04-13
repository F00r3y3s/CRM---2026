import { auth } from "@/lib/auth";
import { z } from "zod";

export type ActionState<T> = {
  success?: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export function createSafeAction<Input, Output>(
  schema: z.ZodType<Input>,
  action: (data: Input, tenantId: string, userId: string) => Promise<Output>
): (data: Input) => Promise<ActionState<Output>> {
  return async (data: Input) => {
    try {
      const session = await auth();
      if (!session || !session.user || !session.user.tenantId) {
        return { error: "Unauthorized" };
      }

      const parsed = schema.safeParse(data);
      if (!parsed.success) {
        return {
          error: "Invalid fields",
          fieldErrors: parsed.error.flatten().fieldErrors,
        };
      }

      const result = await action(parsed.data, session.user.tenantId, session.user.id);
      return { success: true, data: result };
    } catch (e: any) {
      return { error: e.message || "Something went wrong" };
    }
  };
}
