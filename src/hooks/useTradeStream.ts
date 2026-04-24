import { useCallback, useEffect } from 'react';
import { useWebSocket } from './useWebSocket';
import { useTradeStore } from '../store/tradeStore';
import { useConnectionStore } from '../store/connectionStore';
import type { Trade } from '../types/trade.types';

const BINANCE_URL = 'wss://stream.binance.com:9443/ws/btcusdt@trade';

interface BinanceTrade {
  t: number;
  p: string;
  q: string;
  m: boolean;
}

export function useTradeStream() {
  const appendTrade = useTradeStore((s) => s.appendTrade);
  const updateConn = useConnectionStore((s) => s.update);

  const onMessage = useCallback(
    (data: BinanceTrade) => {
      const trade: Trade = {
        id: String(data.t),
        price: parseFloat(data.p),
        qty: parseFloat(data.q),
        time: data.t,
        side: data.m ? 'sell' : 'buy',
      };
      appendTrade(trade);
    },
    [appendTrade],
  );

  const { readyState, reconnectCount, latencyMs } = useWebSocket<BinanceTrade>({
    url: BINANCE_URL,
    onMessage,
    onError: (e) => updateConn('binance', { lastError: (e as ErrorEvent).message ?? 'error' }),
  });

  useEffect(() => {
    updateConn('binance', { readyState, reconnectCount, latencyMs });
  }, [readyState, reconnectCount, latencyMs, updateConn]);
}
