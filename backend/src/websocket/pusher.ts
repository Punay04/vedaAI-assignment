import Pusher from "pusher";
import { config } from "../config/env.js";
import type { WSMessage } from "../types/index.js";

let pusherClient: Pusher | null = null;

export function isPusherConfigured(): boolean {
  return Boolean(
    config.PUSHER_APP_ID &&
    config.PUSHER_KEY &&
    config.PUSHER_SECRET &&
    config.PUSHER_CLUSTER,
  );
}

export function getPusherClient(): Pusher | null {
  if (!isPusherConfigured()) return null;

  if (!pusherClient) {
    pusherClient = new Pusher({
      appId: config.PUSHER_APP_ID as string,
      key: config.PUSHER_KEY as string,
      secret: config.PUSHER_SECRET as string,
      cluster: config.PUSHER_CLUSTER as string,
      useTLS: true,
    });
  }

  return pusherClient;
}

export async function pusherBroadcast(
  assignmentId: string,
  message: WSMessage,
): Promise<void> {
  const client = getPusherClient();
  if (!client) return;

  const channel = `assignment-${assignmentId}`;
  await client.trigger(channel, message.type, message);
}
