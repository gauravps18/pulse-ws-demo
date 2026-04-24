import { create } from 'zustand';
import type { PriceEntry, Trend } from '../types/price.types';

const HISTORY_CAP = 30;

interface PriceState {
  prices: Record<string, PriceEntry>;
  tickCount: number;
  updatePrice: (asset: string, value: number) => void;
}

export const usePriceStore = create<PriceState>((set) => ({
  prices: {},
  tickCount: 0,
  updatePrice: (asset, value) =>
    set((state) => {
      const prev = state.prices[asset];
      const previous = prev?.current ?? value;
      const delta = value - previous;
      const deltaPercent = previous !== 0 ? (delta / previous) * 100 : 0;
      const trend: Trend = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
      const history = prev
        ? [...prev.history.slice(-(HISTORY_CAP - 1)), value]
        : [value];

      return {
        tickCount: state.tickCount + 1,
        prices: {
          ...state.prices,
          [asset]: { current: value, previous, delta, deltaPercent, trend, updatedAt: Date.now(), history },
        },
      };
    }),
}));
