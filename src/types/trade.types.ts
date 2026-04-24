export type TradeSide = 'buy' | 'sell';

export interface Trade {
  id: string;
  price: number;
  qty: number;
  time: number;
  side: TradeSide;
}
