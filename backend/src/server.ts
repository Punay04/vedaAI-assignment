import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import fs from "fs";
import { config } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { redis } from "./config/redis.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import { setupWebSocket } from "./websocket/handler.js";
import { createBroadcastFn } from "./websocket/broadcaster.js";
import { initWorker } from "./workers/generation.worker.js";
import { errorHandler } from "./middleware/errorHandler.js";
import Assignment from "./models/Assignment.js";
import { generatePDF } from "./services/pdf.service.js";

async function startServer(): Promise<void> {
  // Connect to MongoDB
  await connectDB();

  // Verify Redis connection
  try {
    await redis.ping();
    console.log("✅ Redis ping successful");
  } catch (err) {
    console.warn("⚠️  Redis not available, some features may not work:", err);
  }

  // Create Express app
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: ["http://localhost:3000", "http://127.0.0.1:3000" , process.env.FRONTEND_URL!],
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Ensure uploads directory exists
  const uploadsDir = path.resolve(__dirname, "../uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Static files for uploads
  app.use("/uploads", express.static(uploadsDir));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // API Routes
  app.use("/api/assignments", assignmentRoutes);

  // PDF download route
  app.get("/api/assignments/:id/pdf", async (req, res, next) => {
    try {
      const { id } = req.params;

      const assignment = await Assignment.findById(id).lean();
      if (!assignment) {
        res.status(404).json({ success: false, error: "Assignment not found" });
        return;
      }

      if (!assignment.generatedPaper) {
        res.status(400).json({
          success: false,
          error: "No generated paper available for this assignment",
        });
        return;
      }

      const pdfBuffer = await generatePDF(assignment.generatedPaper);

      const filename = `${assignment.subject}_Class${assignment.grade}_${Date.now()}.pdf`;

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  });

  // Global error handler
  app.use(errorHandler);

  // Create HTTP server
  const server = http.createServer(app);

  // Setup WebSocket
  setupWebSocket(server);

  // Initialize BullMQ worker with WebSocket broadcast
  const broadcastFn = createBroadcastFn();
  initWorker(broadcastFn);

  // Start listening
  server.listen(config.PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🚀 VedaAI Backend Server                      ║
║                                                  ║
║   HTTP:      http://localhost:${config.PORT}              ║
║   WebSocket: ws://localhost:${config.PORT}/ws              ║
║   Env:       ${config.NODE_ENV}                       ║
║                                                  ║
╚══════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown
  const gracefulShutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log("HTTP server closed");
    });
    await redis.quit();
    console.log("Redis connection closed");
    process.exit(0);
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

startServer().catch((error) => {
  console.error("❌ Failed to start server:", error);
  process.exit(1);
});
