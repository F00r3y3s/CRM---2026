import { Queue } from "bullmq";
import { connection } from "./connection";

// Used for incoming email webhooks (Gmail, MS365)
export const syncQueue = new Queue("sync-queue", { connection });
