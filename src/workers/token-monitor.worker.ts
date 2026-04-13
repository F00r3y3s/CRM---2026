import { Worker, Job } from "bullmq";
import { systemPrisma } from "@/lib/db/rls-prisma";
import { connection } from "@/lib/queue/connection";

export const tokenMonitorWorker = new Worker(
  "token-monitor-queue",
  async (job: Job) => {
    console.log(`[Token Monitor] Checking for expired OAuth tokens...`);
    
    const now = Math.floor(Date.now() / 1000); // NextAuth stores expires_at in seconds

    let skip = 0;
    const batchSize = 100;
    let totalProcessed = 0;

    while (true) {
      // Find accounts where token is expired or expires in the next 5 minutes
      const expiringAccounts = await systemPrisma.account.findMany({
        where: {
          expires_at: {
            lte: now + 300, // 5 minutes
          },
        },
        include: {
          user: true,
        },
        take: batchSize,
        skip: skip,
      });

      if (expiringAccounts.length === 0) {
        break;
      }

      for (const account of expiringAccounts) {
        console.log(`[Token Monitor] Token expired for user ${account.userId} (${account.provider})`);

        if (!account.user.tenantId) {
          console.warn(`[Token Monitor] Skipping AuditLog for user ${account.userId}; tenantId is missing.`);
          continue;
        }

        // Here we use systemPrisma to record the event
        await systemPrisma.auditLog.create({
          data: {
            tenantId: account.user.tenantId,
            userId: account.userId,
            entityType: "Account",
            entityId: account.id,
            action: "TOKEN_EXPIRED",
            changes: {
              provider: account.provider,
              message: `Your ${account.provider} integration token has expired. Please reconnect in settings.`
            }
          }
        });
        
        // We could also enqueue an email notification job here
      }

      skip += batchSize;
      totalProcessed += expiringAccounts.length;
    }

    console.log(`[Token Monitor] Processed ${totalProcessed} expired tokens.`);
    return { success: true, count: totalProcessed };
  },
  { connection }
);
