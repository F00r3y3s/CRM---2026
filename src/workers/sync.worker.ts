import { Worker, Job } from "bullmq";
import { systemPrisma, withTenant } from "@/lib/db/rls-prisma";

// Expected basic shape of Google/MS webhook payload that our system standardizes
// (For this epic, we assume this extraction logic works to isolate the incoming sender's email)
export interface SyncJobData {
  provider: "google" | "microsoft";
  tenantId: string;
  payload: {
    senderEmail?: string;
    messageId?: string;
    subject?: string;
    body?: string;
    // other raw provider data...
  };
  receivedAt: number;
}

export async function processSyncJob(jobData: SyncJobData) {
  const { senderEmail, subject, body } = jobData.payload;

  if (!senderEmail) {
    console.warn("No senderEmail extracted from webhook payload.");
    return { skipped: true, reason: "No sender email" };
  }

  const { tenantId } = jobData;
  if (!tenantId) {
    console.warn("No tenantId in job data.");
    return { skipped: true, reason: "No tenantId" };
  }

  // 1. Cross-reference sender against active sequence subscriptions
  const matchedContacts = await systemPrisma.contact.findMany({
    where: { email: senderEmail, tenantId }
  });

  if (matchedContacts.length === 0) {
    return { skipped: true, reason: "Sender is not a known Contact" };
  }

  const contactIds = matchedContacts.map(c => c.id);

  const activeSubscriptions = await systemPrisma.sequenceSubscription.findMany({
    where: {
      contactId: { in: contactIds },
      status: "ACTIVE"
    }
  });

  let haltedCount = 0;

  for (const subscription of activeSubscriptions) {
    const { tenantId, id, userId, contactId, dealId, sequenceId } = subscription;
    const tenantPrisma = withTenant(tenantId);

    // Halt the sequence
    await tenantPrisma.sequenceSubscription.update({
      where: { id },
      data: { status: "HALTED" }
    });

    // Record the system activity indicating the halt
    await tenantPrisma.activity.create({
      data: {
        tenantId,
        type: "EMAIL",
        direction: "INBOUND",
        subject: `Sequence Halted: Reply Received - ${subject || 'No Subject'}`,
        body: `Prospect replied. Automated sequence halted to allow manual intervention. \n\n${body || ''}`,
        date: new Date(),
        userId: userId,
        contactId: contactId,
        dealId: dealId
      }
    });

    haltedCount++;
  }

  return { success: true, haltedCount };
}

export const syncWorker = new Worker<SyncJobData>(
  "sync-queue",
  async (job: Job<SyncJobData>) => {
    return await processSyncJob(job.data);
  },
  {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
    },
    concurrency: 5
  }
);
