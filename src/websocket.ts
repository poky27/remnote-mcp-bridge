/**
 * WebSocket Client for RemNote MCP Bridge
 */

import { BridgeRequest, BridgeResponse } from './types';

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval = 5000;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private messageHandler: ((request: BridgeRequest) => Promise<BridgeResponse>) | null = null;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        console.log(`[MCP Bridge] Connecting to ${this.url}`);
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('[MCP Bridge] Connected to MCP server');
          if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
          }
          resolve();
        };

        this.ws.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);
            
            // Handle ping/pong
            if (data.type === 'ping') {
              this.ws?.send(JSON.stringify({ type: 'pong' }));
              return;
            }

            // Handle connected event
            if (data.type === 'connected') {
              console.log('[MCP Bridge] Server acknowledged connection:', data.connectionId);
              return;
            }

            // Handle bridge requests
            if (data.id && data.action && this.messageHandler) {
              const request = data as BridgeRequest;
              console.log(`[MCP Bridge] Received request: ${request.action} (${request.id})`);
              
              const response = await this.messageHandler(request);
              this.send(response);
            }
          } catch (err) {
            console.error('[MCP Bridge] Error processing message:', err);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[MCP Bridge] WebSocket error:', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[MCP Bridge] Disconnected from MCP server');
          this.scheduleReconnect();
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('[MCP Bridge] Cannot send - not connected');
    }
  }

  onMessage(handler: (request: BridgeRequest) => Promise<BridgeResponse>): void {
    this.messageHandler = handler;
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private scheduleReconnect(): void {
    if (!this.reconnectTimer) {
      console.log(`[MCP Bridge] Reconnecting in ${this.reconnectInterval}ms...`);
      this.reconnectTimer = setTimeout(() => {
        this.connect().catch((err) => {
          console.error('[MCP Bridge] Reconnection failed:', err);
        });
      }, this.reconnectInterval);
    }
  }
}
