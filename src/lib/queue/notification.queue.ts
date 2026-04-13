import { Queue } from "bullmq";
import { connection } from "@/lib/queue/connection";

export const notificationQueue = new Queue("notification-queue", { connection });
