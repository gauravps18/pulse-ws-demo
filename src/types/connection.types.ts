export type ConnectionId = 'coincap' | 'binance' | 'echo';

export interface ConnectionHealth {
  id: ConnectionId;
  readyState: number;
  latencyMs: number | null;
  reconnectCount: number;
  lastError: string | null;
}
