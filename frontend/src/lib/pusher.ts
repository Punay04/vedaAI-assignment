import Pusher from "pusher-js";
import type { Channel } from "pusher-js";
import { WSMessage } from "@/types";

type WSCallback = (data: WSMessage) => void;

class PusherClient {
  private static instance: PusherClient;
  private pusher: Pusher | null = null;
  private channelName: string | null = null;
  private channel: Channel | null = null;

  public onStarted: WSCallback | null = null;
  public onProgress: WSCallback | null = null;
  public onCompleted: WSCallback | null = null;
  public onFailed: WSCallback | null = null;

  static isConfigured(): boolean {
    return Boolean(
      process.env.NEXT_PUBLIC_PUSHER_KEY &&
      process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
    );
  }

  static getInstance(): PusherClient {
    if (!PusherClient.instance) {
      PusherClient.instance = new PusherClient();
    }
    return PusherClient.instance;
  }

  connect(): void {
    if (!PusherClient.isConfigured()) return;
    if (this.pusher) return;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY as string;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER as string;

    this.pusher = new Pusher(key, {
      cluster,
      forceTLS: true,
    });

    this.pusher.connection.bind("error", (err: unknown) => {
      console.error("[Pusher] Connection error:", err);
    });
  }

  subscribe(assignmentId: string): void {
    if (!PusherClient.isConfigured()) return;
    if (!this.pusher) this.connect();

    const nextChannel = `assignment-${assignmentId}`;
    if (this.channelName === nextChannel) return;

    if (this.channel) {
      this.channel.unbind_all();
      this.pusher?.unsubscribe(this.channelName as string);
    }

    this.channelName = nextChannel;
    this.channel = this.pusher?.subscribe(nextChannel) ?? null;

    if (!this.channel) return;

    this.channel.bind("generation:started", (data: WSMessage) => {
      this.onStarted?.(data);
    });

    this.channel.bind("generation:progress", (data: WSMessage) => {
      this.onProgress?.(data);
    });

    this.channel.bind("generation:completed", (data: WSMessage) => {
      this.onCompleted?.(data);
    });

    this.channel.bind("generation:failed", (data: WSMessage) => {
      this.onFailed?.(data);
    });
  }

  unsubscribe(assignmentId: string): void {
    if (!this.pusher || !this.channel || !this.channelName) return;
    if (this.channelName !== `assignment-${assignmentId}`) return;

    this.channel.unbind_all();
    this.pusher.unsubscribe(this.channelName);
    this.channel = null;
    this.channelName = null;
  }

  disconnect(): void {
    if (this.channel) {
      this.channel.unbind_all();
      this.pusher?.unsubscribe(this.channelName as string);
    }

    this.channel = null;
    this.channelName = null;
    this.pusher?.disconnect();
    this.pusher = null;
  }
}

export default PusherClient;
