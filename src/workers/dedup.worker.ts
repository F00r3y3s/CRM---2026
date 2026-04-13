import { Worker, Job } from "bullmq";
import { DEDUP_QUEUE_NAME } from "@/lib/queue/dedup.queue";
import { connection } from "@/lib/queue/connection";
import { DedupService } from "@/lib/enrichment/dedup.service";

export const dedupWorker = new Worker(DEDUP_QUEUE_NAME, async (job: Job) => {
  const { tenantId, contactId } = job.data;
  
  if (job.name === "CHECK_CONTACT_DUPLICATES") {
    try {
      await DedupService.findDuplicatesForContact(tenantId, contactId);
    } catch (err: any) {
      console.error(`[DedupWorker] Failed job ${job.id}:`, err);
      throw err;
    }
  }
}, { connection, concurrency: 2 });
