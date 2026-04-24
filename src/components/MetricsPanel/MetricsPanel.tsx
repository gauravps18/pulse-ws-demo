import { useEffect, useRef, useState } from 'react';
import { usePriceStore } from '../../store/priceStore';
import { useTradeStore } from '../../store/tradeStore';
import { useMessageStore } from '../../store/messageStore';
import { useConnectionStore } from '../../store/connectionStore';

interface Metric {
  label: string;
  value: string | number;
}

function MetricItem({ label, value }: Metric) {
  return (
    <div className="flex flex-col gap-0.5 min-w-[120px]">
      <span className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</span>
      <span className="text-sm font-mono text-gray-100">{value}</span>
    </div>
  );
}

export function MetricsPanel() {
  const tickCount = usePriceStore((s) => s.tickCount);
  const tradeCount = useTradeStore((s) => s.snapshot.length);
  const msgCount = useMessageStore((s) => s.messages.length);
  const connections = useConnectionStore((s) => s.connections);

  const [ticksPerSec, setTicksPerSec] = useState(0);
  const [heapMb, setHeapMb] = useState<string | null>(null);
  const prevTickRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = usePriceStore.getState().tickCount;
      setTicksPerSec(current - prevTickRef.current);
      prevTickRef.current = current;

      if ('memory' in performance) {
        const mem = (performance as Performance & { memory: { usedJSHeapSize: number } }).memory;
        setHeapMb((mem.usedJSHeapSize / 1024 / 1024).toFixed(1));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalReconnects = Object.values(connections).reduce((sum, c) => sum + c.reconnectCount, 0);
  const openCount = Object.values(connections).filter((c) => c.readyState === WebSocket.OPEN).length;
  const totalFeeds = Object.keys(connections).length;

  return (
    <div className="bg-gray-900 border-t border-gray-700 px-4 py-2 flex flex-wrap gap-x-8 gap-y-2">
      <MetricItem label="Price ticks/s" value={ticksPerSec} />
      <MetricItem label="Price ticks total" value={tickCount.toLocaleString()} />
      <MetricItem label="Buffered trades" value={tradeCount} />
      <MetricItem label="Messages sent" value={msgCount} />
      <MetricItem label="Reconnects" value={totalReconnects} />
      <MetricItem label="Active feeds" value={`${openCount} / ${totalFeeds}`} />
      {heapMb !== null && <MetricItem label="JS Heap" value={`${heapMb} MB`} />}
    </div>
  );
}
