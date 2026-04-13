import { Worker, Job } from "bullmq";
import { systemPrisma, withTenant } from "@/lib/db/rls-prisma";
import { decrypt } from "@/lib/encryption";
import { connection } from "@/lib/queue/connection";

interface EmailDispatchJobData {
  draftId: string;
}

export const emailDispatchWorker = new Worker(
  "email-dispatch-queue",
  async (job: Job<EmailDispatchJobData>) => {
    const { draftId } = job.data;

    try {
      // Step 1: Get the tenantId using system context
      const draftInfo = await systemPrisma.emailDraft.findUnique({
        where: { id: draftId },
        select: { tenantId: true },
      });

      if (!draftInfo) {
        throw new Error(`EmailDraft ${draftId} not found`);
      }

      // Step 2: Switch to tenant-scoped DB instance
      const db = withTenant(draftInfo.tenantId);

      const draft = await db.emailDraft.findUnique({
        where: { id: draftId },
        include: {
          author: {
            include: {
              accounts: true,
            },
          },
        },
      });

      if (!draft) {
        throw new Error(`EmailDraft ${draftId} not found in tenant ${draftInfo.tenantId}`);
      }

      if (draft.status !== "APPROVED") {
        console.warn(`[Email Dispatch] Draft ${draftId} is not APPROVED (status: ${draft.status}). Skipping.`);
        return { skipped: true };
      }

      const validAccounts = draft.author.accounts.filter((a) =>
        ["google", "azure-ad"].includes(a.provider)
      );
      const account = draft.accountId
        ? validAccounts.find((a) => a.id === draft.accountId)
        : validAccounts[0];

      if (!account || !account.access_token) {
        throw new Error(`No linked OAuth account found for user ${draft.authorId}`);
      }

      // Decrypt the stored access token before using it
      const accessToken = decrypt(account.access_token);

      console.log(`[Email Dispatch] Dispatching draft ${draftId} via ${account.provider} for user ${draft.authorId}`);

      // --- Actual send implementation (stubbed) ---
      const sendSuccess = await stubSendEmail({
        provider: account.provider,
        accessToken,
        to: draft.toEmail,
        subject: draft.subject,
        body: draft.body,
      });

      if (!sendSuccess) {
        await db.emailDraft.update({
          where: { id: draftId },
          data: { status: "FAILED" },
        });
        throw new Error(`[Email Dispatch] Failed to dispatch draft ${draftId}`);
      }

      // Mark as sent
      await db.emailDraft.update({
        where: { id: draftId },
        data: { status: "SENT", sentAt: new Date() },
      });

      console.log(`[Email Dispatch] Draft ${draftId} dispatched successfully.`);
      return { success: true, draftId };
    } catch (error) {
      if (job.attemptsMade >= (job.opts.attempts || 1) - 1) {
        // Fallback to system prisma for final failure update if needed, 
        // but prefer db context if we have the tenantId
        await systemPrisma.emailDraft.update({
          where: { id: draftId },
          data: { status: "FAILED" },
        }).catch(console.error);
      }
      throw error;
    }
  },
  { connection }
);

/**
 * Stub email sender — replace with real Gmail/Graph API calls in Epic 5.
 */
async function stubSendEmail(args: {
  provider: string;
  accessToken: string;
  to: string;
  subject: string;
  body: string;
}): Promise<boolean> {
  console.log(`[Email Dispatch STUB] Would send email via ${args.provider} to ${args.to}: "${args.subject}"`);
  // Return true to simulate success in dev
  return true;
}
