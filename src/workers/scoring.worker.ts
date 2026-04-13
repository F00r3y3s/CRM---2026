import { Worker, Job, Queue } from "bullmq";
import { SCORING_QUEUE_NAME } from "@/lib/queue/scoring.queue";
import { connection } from "@/lib/queue/connection";
import { ScoringService } from "@/lib/enrichment/scoring.service";
import { systemPrisma, withTenant } from "@/lib/db/rls-prisma";
import { calculatePriorityScore } from "@/lib/scoring/lead-scoring";

// For the regular event-based scoring queue
export const scoringWorker = new Worker(SCORING_QUEUE_NAME, async (job: Job) => {
  const { tenantId, contactId } = job.data;
  
  if (job.name === "RECALCULATE_SCORE") {
    try {
      await ScoringService.recalculateScore(tenantId, contactId);
    } catch (err: any) {
      console.error(`[ScoringWorker] Failed job ${job.id}:`, err);
      throw err;
    }
  }

  if (job.name === "WEEKLY_DECAY") {
    try {
      await ScoringService.applyWeeklyDecay(tenantId);
    } catch (err: any) {
      console.error(`[ScoringWorker] Failed job ${job.id} for tenant ${tenantId}:`, err);
      throw err;
    }
  }
}, { connection, concurrency: 5 });

// For the nightly cron deal priority scoring
export const nightlyScoringQueue = new Queue("scoring-cron-queue", { connection });

// We ensure the repeatable job is registered when the worker file is evaluated
nightlyScoringQueue.add("nightly-scoring", {}, {
  repeat: { cron: "0 2 * * *" },
  jobId: "nightly-scoring-cron", 
}).catch(console.error);

export const nightlyScoringWorker = new Worker("scoring-cron-queue", async (job: Job) => {
  console.log(`[NightlyScoringWorker] Starting nightly deal scoring sweep...`);
  try {
    const tenants = await systemPrisma.tenant.findMany({ select: { id: true } });
    let totalProcessed = 0;
    
    for (const tenant of tenants) {
      const db = withTenant(tenant.id);
      const deals = await db.deal.findMany({
        include: { activities: true, company: true },
      });
      
      for (const deal of deals) {
        const score = calculatePriorityScore(deal);
        await db.deal.update({ where: { id: deal.id }, data: { priorityScore: score } });
        totalProcessed++;
      }
    }
    console.log(`[NightlyScoringWorker] Completed nightly sweep. Processed ${totalProcessed} deals across ${tenants.length} tenants.`);
    return { status: 'success', totalProcessed, tenants: tenants.length };
  } catch (err: any) {
    console.error(`[NightlyScoringWorker] Failed nightly scoring:`, err);
    throw err;
  }
}, { connection, concurrency: 1 });
