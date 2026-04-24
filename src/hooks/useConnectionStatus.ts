import { useShallow } from 'zustand/shallow';
import { useConnectionStore } from '../store/connectionStore';
import type { ConnectionHealth } from '../types/connection.types';

const ORDER: string[] = ['coincap', 'binance', 'echo'];

export function useConnectionStatus(): ConnectionHealth[] {
  return useConnectionStore(
    useShallow((s) =>
      ORDER.map(
        (id) =>
          s.connections[id] ?? {
            id,
            readyState: WebSocket.CONNECTING,
            latencyMs: null,
            reconnectCount: 0,
            lastError: null,
          },
      ),
    ),
  );
}
