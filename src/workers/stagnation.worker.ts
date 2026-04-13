import { Worker, Job } from "bullmq";
import { STAGNATION_QUEUE_NAME } from "@/lib/queue/stagnation.queue";
import { connection } from "@/lib/queue/connection";
import { LeadService } from "@/lib/services/lead.service";

export const stagnationWorker = new Worker(STAGNATION_QUEUE_NAME, async (job: Job) => {
  if (job.name === "RETURN_STAGNANT_LEADS") {
    console.log("[StagnationWorker] Starting sweep for stagnant leads...");
    try {
      const count = await LeadService.returnStagnantLeads();
      console.log(`[StagnationWorker] Sweep complete. Returned ${count} leads to the pool.`);
      return count;
    } catch (err: any) {
      console.error(`[StagnationWorker] Failed job ${job.id}:`, err);
      throw err;
    }
  }
}, { connection, concurrency: 1 });
