import { useCallback, useEffect } from 'react';
import { useWebSocket } from './useWebSocket';
import { usePriceStore } from '../store/priceStore';
import { useConnectionStore } from '../store/connectionStore';

const COINCAP_URL = 'wss://ws.coincap.io/prices?assets=bitcoin,ethereum,solana';

export function usePriceFeed() {
  const updatePrice = usePriceStore((s) => s.updatePrice);
  const updateConn = useConnectionStore((s) => s.update);

  const onMessage = useCallback(
    (data: Record<string, string>) => {
      for (const [asset, rawValue] of Object.entries(data)) {
        const value = parseFloat(rawValue);
        if (!isNaN(value)) updatePrice(asset, value);
      }
    },
    [updatePrice],
  );

  const { readyState, reconnectCount, latencyMs } = useWebSocket<Record<string, string>>({
    url: COINCAP_URL,
    onMessage,
    onError: (e) => updateConn('coincap', { lastError: (e as ErrorEvent).message ?? 'error' }),
  });

  useEffect(() => {
    updateConn('coincap', { readyState, reconnectCount, latencyMs });
  }, [readyState, reconnectCount, latencyMs, updateConn]);
}
