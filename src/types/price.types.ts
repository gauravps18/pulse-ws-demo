export type Trend = 'up' | 'down' | 'flat';

export interface PriceTick {
  asset: string;
  value: number;
}

export interface PriceEntry {
  current: number;
  previous: number;
  delta: number;
  deltaPercent: number;
  trend: Trend;
  updatedAt: number;
  history: number[];
}
