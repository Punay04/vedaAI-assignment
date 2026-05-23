import { WSMessage } from "@/types";

type WSCallback = (data: WSMessage) => void;

class WebSocketClient {
  private static instance: WebSocketClient;
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private subscriptions = new Set<string>();

  public onStarted: WSCallback | null = null;
  public onProgress: WSCallback | null = null;
  public onCompleted: WSCallback | null = null;
  public onFailed: WSCallback | null = null;

  private constructor() {
    const base = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:5050";
    this.url = base.endsWith("/ws") ? base : `${base}/ws`;
  }

  static getInstance(): WebSocketClient {
    if (!WebSocketClient.instance) {
      WebSocketClient.instance = new WebSocketClient();
    }
    return WebSocketClient.instance;
  }

  connect(): void {
    if (
      this.ws?.readyState === WebSocket.OPEN ||
      this.ws?.readyState === WebSocket.CONNECTING
    )
      return;

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log("[WS] Connected");
        this.reconnectAttempts = 0;
        this.subscriptions.forEach((id) => {
          this.ws?.send(
            JSON.stringify({ type: "subscribe", assignmentId: id }),
          );
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const data: WSMessage = JSON.parse(event.data);
          switch (data.type) {
            case "generation:started":
              this.onStarted?.(data);
              break;
            case "generation:progress":
              this.onProgress?.(data);
              break;
            case "generation:completed":
              this.onCompleted?.(data);
              break;
            case "generation:failed":
              this.onFailed?.(data);
              break;
          }
        } catch (e) {
          console.error("[WS] Parse error:", e);
        }
      };

      this.ws.onclose = (event) => {
        console.log(`[WS] Disconnected (code: ${event.code})`);
        this.ws = null;
        this.attemptReconnect();
      };

      this.ws.onerror = () => {
        // onerror always fires before onclose — onclose handles reconnection
        // No need to log here to avoid noise
      };
    } catch (e) {
      console.error("[WS] Connection error:", e);
      this.attemptReconnect();
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;
    console.log(
      `[WS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`,
    );
    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  disconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  subscribe(assignmentId: string): void {
    this.subscriptions.add(assignmentId);
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "subscribe", assignmentId }));
    }
  }

  unsubscribe(assignmentId: string): void {
    this.subscriptions.delete(assignmentId);
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "unsubscribe", assignmentId }));
    }
  }
}

export default WebSocketClient;
