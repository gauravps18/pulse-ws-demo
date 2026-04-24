import { describe, it, expect, beforeEach } from 'vitest';
import { useTradeStore } from './tradeStore';
import type { Trade } from '../types/trade.types';

beforeEach(() => {
  useTradeStore.getState().clear();
  useTradeStore.setState({ paused: false });
});

const makeTrade = (id: string): Trade => ({
  id,
  price: 60000,
  qty: 0.01,
  time: Date.now(),
  side: 'buy',
});

describe('tradeStore', () => {
  it('appendTrade updates snapshot', () => {
    useTradeStore.getState().appendTrade(makeTrade('1'));
    expect(useTradeStore.getState().snapshot).toHaveLength(1);
  });

  it('snapshot stays frozen while paused', () => {
    useTradeStore.getState().appendTrade(makeTrade('1'));
    useTradeStore.getState().setPaused(true);
    useTradeStore.getState().appendTrade(makeTrade('2'));
    expect(useTradeStore.getState().snapshot).toHaveLength(1);
  });

  it('resume flushes buffered trades to snapshot', () => {
    useTradeStore.getState().setPaused(true);
    useTradeStore.getState().appendTrade(makeTrade('1'));
    useTradeStore.getState().appendTrade(makeTrade('2'));
    useTradeStore.getState().setPaused(false);
    expect(useTradeStore.getState().snapshot).toHaveLength(2);
  });

  it('buffer keeps filling past 200 — oldest evicted', () => {
    for (let i = 0; i < 205; i++) {
      useTradeStore.getState().appendTrade(makeTrade(String(i)));
    }
    expect(useTradeStore.getState().snapshot).toHaveLength(200);
  });
});
