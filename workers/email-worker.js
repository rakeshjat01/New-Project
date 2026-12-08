import { Worker } from "bullmq";
import { redisConnection } from "../config/index.js";
import { EMAIL_QUEUE_NAME } from "../src/queues/index.js";
import { MailerUtil } from "../utils/index.js";

const emailWorker = new Worker(
  EMAIL_QUEUE_NAME,
  async (job) => {
    const { type, to, otp, name, subject, html, text } = job.data;

    if (type === "REGISTER_OTP") {
      await MailerUtil.sendRegistrationOtpEmail(to, otp, name);
      return { type, sentTo: to };
    }

    if (type === "PASSWORD_UPDATE_OTP") {
      await MailerUtil.sendPasswordUpdateOtpEmail(to, otp, name);
      return { type, sentTo: to };
    }

    await MailerUtil.sendMail({ to, subject, html, text });
    return { type: type || "RAW_EMAIL", sentTo: to };
  },
  {
    connection: redisConnection,
    concurrency: 5,
  }
);

emailWorker.on("completed", (job) => {
  console.log(`Email job ${job.id} (${job.data.type}) completed -> ${job.data.to}`);
});

emailWorker.on("failed", (job, err) => {
  console.error(`Email job ${job?.id} failed:`, err.message);
});

export { emailWorker };