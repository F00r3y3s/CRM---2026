import { Worker, Job } from "bullmq";
import { systemPrisma, withTenant } from "../lib/db/rls-prisma";
import { decrementCredit } from "../lib/services/credit.service";
import { connection } from "../lib/queue/connection";

export async function processSequenceSubscriptions() {
  const now = new Date();
  
  // 1. Fetch all ACTIVE subscriptions that are due for execution
  const dueSubscriptions = await systemPrisma.sequenceSubscription.findMany({
    where: {
      status: "ACTIVE",
      nextExecutionAt: { lte: now },
    },
    include: {
      sequence: {
        include: {
          steps: true
        }
      }
    }
  });

  for (const subscription of dueSubscriptions) {
    if (!subscription.currentStepId) {
      // Advance to COMPLETED if there's no step pointer
      await withTenant(subscription.tenantId).sequenceSubscription.update({
        where: { id: subscription.id },
        data: { status: "COMPLETED" }
      });
      continue;
    }

    const currentStep = subscription.sequence.steps.find((s: any) => s.id === subscription.currentStepId);
    if (!currentStep) {
      // Step doesn't exist anymore, mark completed or halted
      await withTenant(subscription.tenantId).sequenceSubscription.update({
        where: { id: subscription.id },
        data: { status: "COMPLETED" }
      });
      continue;
    }

    const { tenantId } = subscription;
    const tenantPrisma = withTenant(tenantId);

    try {
      let nextExecutionAt = subscription.nextExecutionAt;
      let nextStepId: string | null = currentStep.nextStepId;

      if (currentStep.type === "EMAIL") {
        const creditResult = await decrementCredit(tenantId, "EMAIL_SEQUENCE");
        if (!creditResult.success || creditResult.exhausted) {
          console.warn(`[sequence] Tenant ${tenantId} credit check failed or exhausted. Skipping job.`);
          await tenantPrisma.sequenceSubscription.update({
            where: { id: subscription.id },
            data: { status: "HALTED", haltReason: "CREDIT_EXHAUSTED" }
          });
          continue;
        }


        // Dispatch the email
        // Note: Actual OAuth dispatch happens here. For MVP/testing we simulate it.
        
        // Record the timeline activity
        await tenantPrisma.activity.create({
          data: {
            tenantId,
            type: "EMAIL",
            direction: "OUTBOUND",
            subject: `Sequence automated: ${currentStep.templateSubject || 'No Subject'}`,
            body: currentStep.templateBody || "",
            date: new Date(),
            userId: subscription.userId,
            contactId: subscription.contactId,
            dealId: subscription.dealId
          }
        });

        // Advance nextExecutionAt to now for EMAIL steps so the cron doesn't re-fire immediately
        nextExecutionAt = new Date();

      } else if (currentStep.type === "DELAY") {
        // Delay node simply delays the next execution
        const delayMinutes = currentStep.delayMinutes || 0;
        nextExecutionAt = new Date(now.getTime() + delayMinutes * 60000);
      }

      const nextStatus = nextStepId ? "ACTIVE" : "COMPLETED";

      await tenantPrisma.sequenceSubscription.update({
        where: { id: subscription.id },
        data: {
          currentStepId: nextStepId,
          nextExecutionAt,
          status: nextStatus
        }
      });

    } catch (err: any) {
      console.error(`Failed to process subscription ${subscription.id}:`, err);
      // In case of error (e.g. Email failed), we keep the status ACTIVE but do not advance currentStepId.
      // Retries are handled by BullMQ rerunning this job.
    }
  }
}

export const sequenceWorker = new Worker(
  "sequence-cron-queue",
  async (job: Job) => {
    await processSequenceSubscriptions();
  },
  {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
    },
    concurrency: 1
  }
);
