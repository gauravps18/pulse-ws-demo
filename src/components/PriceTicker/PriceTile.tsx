import { useEffect, useRef, useState } from 'react';
import { usePriceStore } from '../../store/priceStore';
import { formatPrice, formatPercent, formatRelativeTime } from '../../lib/utils/formatPrice';
import { Sparkline } from './Sparkline';

const LABELS: Record<string, string> = {
  bitcoin: 'Bitcoin (BTC)',
  ethereum: 'Ethereum (ETH)',
  solana: 'Solana (SOL)',
};

const STALE_THRESHOLD_MS = 5000;

interface PriceTileProps {
  asset: string;
}

export function PriceTile({ asset }: PriceTileProps) {
  const entry = usePriceStore((s) => s.prices[asset]);
  const tileRef = useRef<HTMLDivElement>(null);
  const prevTrendRef = useRef<string | undefined>(undefined);
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsStale(entry ? Date.now() - entry.updatedAt > STALE_THRESHOLD_MS : false);
    };
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [entry?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const trend = entry?.trend;
    if (!tileRef.current || !trend || trend === 'flat') return;
    if (trend === prevTrendRef.current) return;
    prevTrendRef.current = trend;

    const el = tileRef.current;
    const cls = trend === 'up' ? 'tick-up' : 'tick-down';
    el.classList.remove('tick-up', 'tick-down');
    void el.offsetWidth;
    el.classList.add(cls);
    const timer = setTimeout(() => el.classList.remove(cls), 600);
    return () => clearTimeout(timer);
  }, [entry?.trend, entry?.updatedAt]);

  if (!entry) {
    return (
      <div className="bg-gray-800 rounded-lg p-4 flex flex-col gap-2 min-w-[180px] animate-pulse">
        <div className="h-3 bg-gray-700 rounded w-2/3" />
        <div className="h-6 bg-gray-700 rounded w-1/2" />
      </div>
    );
  }

  const trendColor = entry.trend === 'up' ? '#22c55e' : entry.trend === 'down' ? '#ef4444' : '#6b7280';

  return (
    <div
      ref={tileRef}
      className="bg-gray-800 rounded-lg p-4 flex flex-col gap-2 min-w-[180px] transition-colors"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400 font-medium">{LABELS[asset] ?? asset}</span>
        {isStale && (
          <span className="text-xs text-amber-400 font-mono">STALE</span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-xl font-mono font-bold text-white">${formatPrice(entry.current)}</span>
        <Sparkline data={entry.history} color={trendColor} />
      </div>
      <div className="flex items-center gap-2 text-xs font-mono">
        <span style={{ color: trendColor }}>
          {entry.trend === 'up' ? '▲' : entry.trend === 'down' ? '▼' : '●'}{' '}
          {formatPercent(entry.deltaPercent)}
        </span>
        <span className="text-gray-500">{formatRelativeTime(entry.updatedAt)}</span>
      </div>
    </div>
  );
}
