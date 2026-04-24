import { PriceTile } from './PriceTile';

const ASSETS = ['bitcoin', 'ethereum', 'solana'];

export function PriceTicker() {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
        Live Prices
      </h2>
      <div className="flex flex-col gap-3">
        {ASSETS.map((asset) => (
          <PriceTile key={asset} asset={asset} />
        ))}
      </div>
    </div>
  );
}
