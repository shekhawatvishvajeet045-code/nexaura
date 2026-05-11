import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';

interface LiveDataPayload {
  type: 'sensor_data' | 'validation_result' | 'network_stats';
  data: Record<string, unknown>;
  timestamp: string;
}

class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();

  /**
   * Initialize WebSocket server attached to the HTTP server
   */
  init(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws/live' });

    this.wss.on('connection', (ws: WebSocket) => {
      this.clients.add(ws);
      console.log(`🔌 WebSocket client connected (${this.clients.size} total)`);

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connection',
        message: 'Connected to NexAura live data stream',
        timestamp: new Date().toISOString(),
      }));

      ws.on('close', () => {
        this.clients.delete(ws);
        console.log(`🔌 WebSocket client disconnected (${this.clients.size} total)`);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });

    console.log('🔌 WebSocket server initialized at /ws/live');
  }

  /**
   * Broadcast data to all connected clients
   */
  broadcast(payload: LiveDataPayload) {
    if (!this.wss) return;

    const message = JSON.stringify(payload);
    let sent = 0;

    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
        sent++;
      }
    }

    if (sent > 0) {
      console.log(`📡 Broadcasted ${payload.type} to ${sent} clients`);
    }
  }

  /**
   * Broadcast new sensor data to live dashboard
   */
  broadcastSensorData(data: Record<string, unknown>) {
    this.broadcast({
      type: 'sensor_data',
      data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Broadcast validation result
   */
  broadcastValidation(data: Record<string, unknown>) {
    this.broadcast({
      type: 'validation_result',
      data,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Get connected client count
   */
  getClientCount(): number {
    return this.clients.size;
  }
}

export const wsService = new WebSocketService();
