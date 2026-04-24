import { useEffect, useRef, useState } from 'react';
import { List } from 'react-window';
import { useTradeStore } from '../../store/tradeStore';
import { formatPrice } from '../../lib/utils/formatPrice';
import type { Trade } from '../../types/trade.types';
import type { CSSProperties } from 'react';

const ROW_HEIGHT = 28;

interface RowProps {
  trades: Trade[];
}

function TradeRow({
  index,
  style,
  trades,
}: {
  index: number;
  style: CSSProperties;
  ariaAttributes: { 'aria-posinset': number; 'aria-setsize': number; role: 'listitem' };
  trades: Trade[];
}) {
  const trade = trades[index];
  if (!trade) return null;
  const isBuy = trade.side === 'buy';
  return (
    <div
      style={style}
      className={`flex items-center gap-3 px-3 text-xs font-mono border-b border-gray-800 ${
        isBuy ? 'text-green-400' : 'text-red-400'
      }`}
    >
      <span className="w-4">{isBuy ? '▲' : '▼'}</span>
      <span className="flex-1">${formatPrice(trade.price)}</span>
      <span className="text-gray-400">{trade.qty.toFixed(5)}</span>
      <span className="text-gray-600 text-[10px]">
        {new Date(trade.time).toLocaleTimeString('en-US', { hour12: false })}
      </span>
    </div>
  );
}

export function TradeLog() {
  const trades = useTradeStore((s) => s.snapshot);
  const paused = useTradeStore((s) => s.paused);
  const setPaused = useTradeStore((s) => s.setPaused);
  const [tradesPerSec, setTradesPerSec] = useState(0);
  const timestampsRef = useRef<number[]>([]);

  useEffect(() => {
    const now = Date.now();
    timestampsRef.current.push(now);
    const windowMs = 1000;
    timestampsRef.current = timestampsRef.current.filter((t) => now - t < windowMs);
    setTradesPerSec(timestampsRef.current.length);
  }, [trades.length]);

  const reversedTrades = [...trades].reverse();
  const rowProps: RowProps = { trades: reversedTrades };

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          BTC/USDT Trades
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-gray-500">{tradesPerSec}/s</span>
          <button
            onClick={() => setPaused(!paused)}
            className={`text-xs px-2 py-0.5 rounded font-mono transition-colors ${
              paused
                ? 'bg-amber-500 text-gray-900 hover:bg-amber-400'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {paused ? 'RESUME' : 'PAUSE'}
          </button>
        </div>
      </div>
      {paused && (
        <div className="text-[10px] text-amber-400 font-mono px-1">
          Paused — buffer collecting in background
        </div>
      )}
      <div className="bg-gray-800 rounded-lg overflow-hidden flex-1">
        <div className="flex items-center gap-3 px-3 py-1.5 text-[10px] font-mono text-gray-500 border-b border-gray-700 uppercase">
          <span className="w-4" />
          <span className="flex-1">Price</span>
          <span>Qty</span>
          <span>Time</span>
        </div>
        <List<RowProps>
          rowHeight={ROW_HEIGHT}
          rowCount={reversedTrades.length}
          rowComponent={TradeRow}
          rowProps={rowProps}
          defaultHeight={400}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
