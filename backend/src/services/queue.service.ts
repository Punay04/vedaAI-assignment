import { Queue } from "bullmq";
import { config } from "../config/env.js";

const redisUrl = new URL(config.REDIS_URL);
const connection = {
  host: redisUrl.hostname || "localhost",
  port: parseInt(redisUrl.port || "6379", 10),
  username: redisUrl.username || undefined,
  password: redisUrl.password || undefined,
  tls: redisUrl.protocol === "rediss:" ? {} : undefined,
};

export const assessmentQueue = new Queue("assessment-generation", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 3600 * 24,
    },
    removeOnFail: {
      count: 50,
    },
  },
});

assessmentQueue.on("error", (err) => {
  console.error("❌ Queue error:", err.message);
});

export async function addGenerationJob(assignmentId: string): Promise<string> {
  const job = await assessmentQueue.add(
    "generate-paper",
    { assignmentId },
    {
      jobId: `gen-${assignmentId}-${Date.now()}`,
    },
  );

  console.log(`📋 Job ${job.id} added for assignment ${assignmentId}`);
  return job.id!;
}

export default assessmentQueue;
