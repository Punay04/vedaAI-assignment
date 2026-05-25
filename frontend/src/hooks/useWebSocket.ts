"use client";
import { useEffect, useRef } from "react";
import PusherClient from "@/lib/pusher";
import WebSocketClient from "@/lib/websocket";
import useAssignmentStore from "@/store/useAssignmentStore";
import { fetchAssignment } from "@/lib/api";

export function useWebSocket(assignmentId: string | null) {
  const wsRef = useRef<WebSocketClient | PusherClient | null>(null);
  const { setGenerationStatus, setGenerationProgress, setCurrentAssignment } =
    useAssignmentStore();

  useEffect(() => {
    if (!assignmentId) return;

    const ws = PusherClient.isConfigured()
      ? PusherClient.getInstance()
      : WebSocketClient.getInstance();
    wsRef.current = ws;

    ws.onStarted = () => {
      setGenerationStatus("processing");
      setGenerationProgress(10, "Starting assessment generation...");
    };

    ws.onProgress = (data) => {
      setGenerationProgress(
        data.progress || 50,
        data.message || "Generating questions...",
      );
    };

    ws.onCompleted = async (data) => {
      setGenerationStatus("completed");
      setGenerationProgress(100, "Assessment generated successfully!");
      if (data.assignmentId) {
        try {
          const updated = await fetchAssignment(data.assignmentId);
          setCurrentAssignment(updated);
        } catch (e) {
          console.error("Failed to fetch updated assignment:", e);
        }
      }
    };

    ws.onFailed = (data) => {
      setGenerationStatus("failed");
      setGenerationProgress(0, data.error || "Generation failed");
    };

    ws.connect();
    ws.subscribe(assignmentId);

    return () => {
      ws.unsubscribe(assignmentId);
      ws.onStarted = null;
      ws.onProgress = null;
      ws.onCompleted = null;
      ws.onFailed = null;
    };
  }, [
    assignmentId,
    setGenerationStatus,
    setGenerationProgress,
    setCurrentAssignment,
  ]);
}
