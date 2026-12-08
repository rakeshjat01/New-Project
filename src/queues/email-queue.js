import { Queue } from "bullmq";
import { redisConnection } from "../config/index.js";

const EMAIL_QUEUE_NAME = "email-queue";

const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

async function enqueueEmail(jobData, { delayMs = 0 } = {}) {
  return emailQueue.add(
    jobData.type || "send-email",
    jobData,
    delayMs > 0 ? { delay: delayMs } : undefined
  );
}

export { emailQueue, EMAIL_QUEUE_NAME, enqueueEmail };