import { Queue } from "bullmq";
import { connection } from "./connection";

export const DEDUP_QUEUE_NAME = "dedup-queue";

export const dedupQueue = new Queue(DEDUP_QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: { age: 86400 }, // Keep completed jobs for 24 hours
    removeOnFail: { age: 604800 },    // Keep failed jobs for 7 days
  },
});
