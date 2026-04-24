import { create } from 'zustand';
import type { ConnectionHealth, ConnectionId } from '../types/connection.types';

interface ConnectionState {
  connections: Record<string, ConnectionHealth>;
  update: (id: ConnectionId, patch: Partial<ConnectionHealth>) => void;
}

const defaults = (id: ConnectionId): ConnectionHealth => ({
  id,
  readyState: WebSocket.CONNECTING,
  latencyMs: null,
  reconnectCount: 0,
  lastError: null,
});

export const useConnectionStore = create<ConnectionState>((set) => ({
  connections: {},
  update: (id, patch) =>
    set((state) => ({
      connections: {
        ...state.connections,
        [id]: { ...(state.connections[id] ?? defaults(id)), ...patch },
      },
    })),
}));
