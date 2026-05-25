import { Worker, Job } from "bullmq";
import { config } from "../config/env.js";
import { redis } from "../config/redis.js";
import Assignment from "../models/Assignment.js";
import { generateQuestionPaper } from "../services/ai.service.js";
import type { WSMessage } from "../types/index.js";

type BroadcastFn = (assignmentId: string, message: WSMessage) => void;

const redisUrl = new URL(config.REDIS_URL);
const connection = {
  host: redisUrl.hostname || "localhost",
  port: parseInt(redisUrl.port || "6379", 10),
  username: redisUrl.username || undefined,
  password: redisUrl.password || undefined,
  tls: redisUrl.protocol === "rediss:" ? {} : undefined,
};

export function initWorker(broadcastFn: BroadcastFn): Worker {
  const worker = new Worker(
    "assessment-generation",
    async (job: Job) => {
      const { assignmentId } = job.data as { assignmentId: string };

      console.log(`🔄 Processing job ${job.id} for assignment ${assignmentId}`);

      // Update status to generating
      await Assignment.findByIdAndUpdate(assignmentId, {
        status: "generating",
        jobId: job.id,
      });

      // Notify: started
      broadcastFn(assignmentId, {
        type: "generation:started",
        assignmentId,
        progress: 0,
        message: "Question paper generation started",
      });

      try {
        // Fetch the assignment
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
          throw new Error(`Assignment ${assignmentId} not found`);
        }

        // Progress: fetched assignment
        broadcastFn(assignmentId, {
          type: "generation:progress",
          assignmentId,
          progress: 10,
          message: "Assignment loaded, preparing AI prompt...",
        });

        // Progress: generating
        broadcastFn(assignmentId, {
          type: "generation:progress",
          assignmentId,
          progress: 30,
          message: "Sending request to AI model...",
        });

        // Generate the paper
        const paper = await generateQuestionPaper(assignment.toObject() as any);

        // Progress: generated
        broadcastFn(assignmentId, {
          type: "generation:progress",
          assignmentId,
          progress: 80,
          message: "Paper generated, saving results...",
        });

        // Update the assignment with generated paper
        await Assignment.findByIdAndUpdate(assignmentId, {
          status: "completed",
          generatedPaper: paper,
        });

        // Cache in Redis with 1 hour TTL
        await redis.set(
          `paper:${assignmentId}`,
          JSON.stringify(paper),
          "EX",
          3600,
        );

        // Progress: completed
        broadcastFn(assignmentId, {
          type: "generation:progress",
          assignmentId,
          progress: 100,
          message: "Question paper ready!",
        });

        // Notify: completed
        broadcastFn(assignmentId, {
          type: "generation:completed",
          assignmentId,
          progress: 100,
          message: "Question paper generation completed successfully",
        });

        console.log(
          `✅ Job ${job.id} completed for assignment ${assignmentId}`,
        );
        return { success: true, assignmentId };
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error occurred";

        console.error(`❌ Job ${job.id} failed:`, errorMessage);

        // Update status to failed
        await Assignment.findByIdAndUpdate(assignmentId, {
          status: "failed",
        });

        // Notify: failed
        broadcastFn(assignmentId, {
          type: "generation:failed",
          assignmentId,
          error: errorMessage,
          message: `Generation failed: ${errorMessage}`,
        });

        throw error;
      }
    },
    {
      connection,
      concurrency: 2,
      limiter: {
        max: 5,
        duration: 60000,
      },
    },
  );

  worker.on("completed", (job: Job) => {
    console.log(`✅ Worker: Job ${job.id} completed`);
  });

  worker.on("failed", (job: Job | undefined, err: Error) => {
    console.error(`❌ Worker: Job ${job?.id} failed:`, err.message);
  });

  worker.on("error", (err: Error) => {
    console.error("❌ Worker error:", err.message);
  });

  console.log("✅ BullMQ worker initialized");
  return worker;
}

export default initWorker;
