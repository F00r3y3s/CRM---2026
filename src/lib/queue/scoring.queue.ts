import { Queue } from "bullmq";
import { connection } from "./connection";

export const SCORING_QUEUE_NAME = "scoring-queue";

export const scoringQueue = new Queue(SCORING_QUEUE_NAME, {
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
