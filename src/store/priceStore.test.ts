import { describe, it, expect, beforeEach } from 'vitest';
import { usePriceStore } from './priceStore';

beforeEach(() => {
  usePriceStore.setState({ prices: {}, tickCount: 0 });
});

describe('priceStore', () => {
  it('creates a new entry on first update', () => {
    usePriceStore.getState().updatePrice('bitcoin', 70000);
    const entry = usePriceStore.getState().prices['bitcoin'];
    expect(entry).toBeDefined();
    expect(entry!.current).toBe(70000);
    expect(entry!.trend).toBe('flat');
  });

  it('detects up trend', () => {
    usePriceStore.getState().updatePrice('bitcoin', 70000);
    usePriceStore.getState().updatePrice('bitcoin', 71000);
    const entry = usePriceStore.getState().prices['bitcoin'];
    expect(entry!.trend).toBe('up');
    expect(entry!.delta).toBe(1000);
  });

  it('detects down trend', () => {
    usePriceStore.getState().updatePrice('bitcoin', 70000);
    usePriceStore.getState().updatePrice('bitcoin', 69000);
    expect(usePriceStore.getState().prices['bitcoin']!.trend).toBe('down');
  });

  it('increments tickCount', () => {
    usePriceStore.getState().updatePrice('bitcoin', 1);
    usePriceStore.getState().updatePrice('bitcoin', 2);
    expect(usePriceStore.getState().tickCount).toBe(2);
  });

  it('caps history at 30 entries', () => {
    for (let i = 0; i < 35; i++) {
      usePriceStore.getState().updatePrice('eth', i * 10);
    }
    expect(usePriceStore.getState().prices['eth']!.history.length).toBe(30);
  });
});
