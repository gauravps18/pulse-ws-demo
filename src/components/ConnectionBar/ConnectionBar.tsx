import { useConnectionStatus } from '../../hooks/useConnectionStatus';
import type { ConnectionHealth } from '../../types/connection.types';

const LABELS: Record<string, string> = { coincap: 'CoinCap', binance: 'Binance', echo: 'Echo' };

function statusLabel(s: number): string {
  switch (s) {
    case WebSocket.CONNECTING: return 'CONNECTING';
    case WebSocket.OPEN: return 'OPEN';
    case WebSocket.CLOSING: return 'CLOSING';
    case WebSocket.CLOSED: return 'CLOSED';
    default: return 'UNKNOWN';
  }
}

function StatusDot({ state }: { state: number }) {
  const base = 'w-2.5 h-2.5 rounded-full inline-block mr-2 flex-shrink-0';
  if (state === WebSocket.OPEN)
    return <span className={`${base} bg-green-500`} />;
  if (state === WebSocket.CONNECTING)
    return <span className={`${base} bg-amber-400 status-connecting`} />;
  if (state === WebSocket.CLOSING)
    return <span className={`${base} bg-amber-400`} />;
  return <span className={`${base} bg-red-500`} />;
}

function ConnItem({ conn }: { conn: ConnectionHealth }) {
  return (
    <div className="flex items-center gap-3 text-xs font-mono text-gray-300">
      <StatusDot state={conn.readyState} />
      <span className="w-20 text-gray-100 font-semibold">
        {LABELS[conn.id] ?? conn.id}
      </span>
      <span className="w-20">{statusLabel(conn.readyState)}</span>
      <span className="w-16 text-right">
        {conn.latencyMs !== null ? `${conn.latencyMs}ms` : '—'}
      </span>
      <span className="text-gray-500">↺ {conn.reconnectCount}</span>
      {conn.lastError && (
        <span className="text-red-400 truncate max-w-[160px]">{conn.lastError}</span>
      )}
    </div>
  );
}

export function ConnectionBar() {
  const connections = useConnectionStatus();
  return (
    <div className="bg-gray-900 border-b border-gray-700 px-4 py-2 flex flex-wrap gap-x-8 gap-y-1">
      {connections.map((c) => (
        <ConnItem key={c.id} conn={c} />
      ))}
    </div>
  );
}
