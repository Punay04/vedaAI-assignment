import type { WSMessage } from "../types/index.js";
import { broadcast as wsBroadcast } from "./handler.js";
import { isPusherConfigured, pusherBroadcast } from "./pusher.js";

export type BroadcastFn = (assignmentId: string, message: WSMessage) => void;

export function createBroadcastFn(): BroadcastFn {
  return (assignmentId: string, message: WSMessage) => {
    if (isPusherConfigured()) {
      pusherBroadcast(assignmentId, message).catch((error) => {
        console.warn("[Pusher] Broadcast failed, falling back to ws:", error);
        wsBroadcast(assignmentId, message);
      });
      return;
    }

    wsBroadcast(assignmentId, message);
  };
}
