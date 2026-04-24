import { create } from 'zustand';
import { RingBuffer } from '../lib/utils/ringBuffer';
import type { Trade } from '../types/trade.types';

const BUFFER_CAP = 200;

interface TradeState {
  paused: boolean;
  _buffer: RingBuffer<Trade>;
  snapshot: Trade[];
  appendTrade: (trade: Trade) => void;
  setPaused: (paused: boolean) => void;
  clear: () => void;
}

export const useTradeStore = create<TradeState>((set, get) => ({
  paused: false,
  _buffer: new RingBuffer<Trade>(BUFFER_CAP),
  snapshot: [],
  appendTrade: (trade) => {
    const { _buffer, paused } = get();
    _buffer.push(trade);
    if (!paused) {
      set({ snapshot: _buffer.toArray() });
    }
  },
  setPaused: (paused) => {
    const { _buffer } = get();
    if (!paused) {
      set({ paused, snapshot: _buffer.toArray() });
    } else {
      set({ paused });
    }
  },
  clear: () => {
    get()._buffer.clear();
    set({ snapshot: [] });
  },
}));
