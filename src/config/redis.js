import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL is missing in environment variables");
}

const redisConnection = new Redis(redisUrl, {
  maxRetriesPerRequest: 5,
  connectTimeout: 10000,
  retryStrategy(times) {
    if (times > 10) {
      return null;
    }

    return Math.min(times * 500, 5000);
  },
});

redisConnection.on("connect", () => {
  console.log("Redis connecting...");
});

redisConnection.on("ready", () => {
  console.log("Redis connected successfully!");
});

redisConnection.on("error", (err) => {
  console.error(
    "Redis error:",
    err?.code || err?.name || "UNKNOWN",
    err?.message || ""
  );
});

redisConnection.on("close", () => {
  console.log("Redis connection closed");
});

export { redisConnection };