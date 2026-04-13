import { Queue } from "bullmq";
import { connection } from "./connection";

export const STAGNATION_QUEUE_NAME = "lead-stagnation-queue";

export const stagnationQueue = new Queue(STAGNATION_QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
  },
});

// Schedule the daily sweep
stagnationQueue.add("RETURN_STAGNANT_LEADS", {}, {
  repeat: {
    pattern: "0 0 * * *", // Run every night at midnight
  },
  jobId: "daily-stagnation-sweep"
});
