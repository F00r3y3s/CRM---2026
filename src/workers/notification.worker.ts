import { Worker, Job } from "bullmq";
import { systemPrisma } from "@/lib/db/rls-prisma";
import { connection } from "@/lib/queue/connection";

interface SendMentionEmailJobData {
  recipientId: string;
  mentionedBy: string;
  entityType: string;
  entityId: string;
  notePreview: string;
}

export const notificationWorker = new Worker(
  "notification-queue",
  async (job: Job<SendMentionEmailJobData>) => {
    if (job.name === "send-mention-email") {
      const { recipientId, mentionedBy, entityType, entityId, notePreview } = job.data;

      // System operation — no RLS context required for auth/user lookup
      const user = await systemPrisma.user.findUnique({
        where: { id: recipientId },
        select: { email: true, name: true },
      });

      if (!user || !user.email) {
        console.warn(`[Notification Worker] Recipient ${recipientId} not found or missing email`);
        return { skipped: true, reason: "No email" };
      }

      const entityInfo = entityType !== "Unknown" ? ` on ${entityType}` : "";
      const subject = `You were mentioned in a note${entityInfo}`;
      const body = `${mentionedBy} mentioned you in a note${entityInfo}:

${notePreview}

View it here: /${entityType.toLowerCase()}s/${entityId}
`;

      console.log(`[Notification Worker] Dispatching email to ${user.email} (User: ${user.name || recipientId})`);
      
      // Stub sending email (matching pattern in email-dispatch.worker.ts)
      await stubSendEmail(user.email, subject, body);

      return { success: true, recipientId };
    }
    
    return { skipped: true, reason: "Unknown job name" };
  },
  { connection }
);

async function stubSendEmail(to: string, subject: string, body: string): Promise<boolean> {
  console.log(`[Email Dispatch STUB] Would send email to ${to}: "${subject}"\n${body}`);
  return true;
}
