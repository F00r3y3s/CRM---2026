import { Queue } from "bullmq";
import { connection } from "./connection";

// Used for approved email drafts dispatched via OAuth integration
export const emailDispatchQueue = new Queue("email-dispatch-queue", { connection });
