import { WebSocketServer, WebSocket } from 'ws';
import { Server as HTTPServer } from 'http';
import type { WSMessage } from '../types/index.js';

interface ConnectedClient {
  ws: WebSocket;
  subscribedAssignments: Set<string>;
}

const clients: Map<string, ConnectedClient> = new Map();
let clientIdCounter = 0;

export function broadcast(assignmentId: string, message: WSMessage): void {
  const payload = JSON.stringify(message);
  let sentCount = 0;

  clients.forEach((client) => {
    if (
      client.ws.readyState === WebSocket.OPEN &&
      client.subscribedAssignments.has(assignmentId)
    ) {
      client.ws.send(payload);
      sentCount++;
    }
  });

  if (sentCount > 0) {
    console.log(
      `📡 WebSocket broadcast to ${sentCount} client(s) for assignment ${assignmentId}`
    );
  }
}

export function setupWebSocket(server: HTTPServer): void {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = `client-${++clientIdCounter}`;
    const client: ConnectedClient = {
      ws,
      subscribedAssignments: new Set(),
    };
    clients.set(clientId, client);

    console.log(`🔌 WebSocket client connected: ${clientId} (total: ${clients.size})`);

    // Send welcome message
    ws.send(
      JSON.stringify({
        type: 'connection',
        message: 'Connected to VedaAI WebSocket server',
        clientId,
      })
    );

    ws.on('message', (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());

        switch (message.type) {
          case 'subscribe':
            if (message.assignmentId) {
              client.subscribedAssignments.add(message.assignmentId);
              console.log(
                `📌 ${clientId} subscribed to assignment ${message.assignmentId}`
              );
              ws.send(
                JSON.stringify({
                  type: 'subscribed',
                  assignmentId: message.assignmentId,
                  message: `Subscribed to updates for assignment ${message.assignmentId}`,
                })
              );
            }
            break;

          case 'unsubscribe':
            if (message.assignmentId) {
              client.subscribedAssignments.delete(message.assignmentId);
              console.log(
                `📌 ${clientId} unsubscribed from assignment ${message.assignmentId}`
              );
              ws.send(
                JSON.stringify({
                  type: 'unsubscribed',
                  assignmentId: message.assignmentId,
                  message: `Unsubscribed from updates for assignment ${message.assignmentId}`,
                })
              );
            }
            break;

          default:
            ws.send(
              JSON.stringify({
                type: 'error',
                message: `Unknown message type: ${message.type}`,
              })
            );
        }
      } catch (error) {
        console.error('❌ WebSocket message parse error:', error);
        ws.send(
          JSON.stringify({
            type: 'error',
            message: 'Invalid message format. Expected JSON.',
          })
        );
      }
    });

    ws.on('close', () => {
      clients.delete(clientId);
      console.log(
        `🔌 WebSocket client disconnected: ${clientId} (total: ${clients.size})`
      );
    });

    ws.on('error', (error: Error) => {
      console.error(`❌ WebSocket error for ${clientId}:`, error.message);
      clients.delete(clientId);
    });
  });

  wss.on('error', (error: Error) => {
    console.error('❌ WebSocket server error:', error.message);
  });

  console.log('✅ WebSocket server initialized on /ws');
}
