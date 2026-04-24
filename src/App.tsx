import './index.css';
import { usePriceFeed } from './hooks/usePriceFeed';
import { useTradeStream } from './hooks/useTradeStream';
import { ConnectionBar } from './components/ConnectionBar/ConnectionBar';
import { PriceTicker } from './components/PriceTicker/PriceTicker';
import { TradeLog } from './components/TradeLog/TradeLog';
import { MessageChannel } from './components/MessageChannel/MessageChannel';
import { MetricsPanel } from './components/MetricsPanel/MetricsPanel';

function DataLoader() {
  usePriceFeed();
  useTradeStream();
  return null;
}

function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      <DataLoader />

      <header className="border-b border-gray-800 px-4 py-2">
        <h1 className="text-sm font-bold tracking-widest text-indigo-400 uppercase">
          Pulse — Real-Time Dashboard
        </h1>
      </header>

      <ConnectionBar />

      <main className="flex-1 grid grid-cols-[220px_1fr_260px] gap-4 p-4 min-h-0">
        <aside className="flex flex-col gap-4">
          <PriceTicker />
        </aside>

        <section className="flex flex-col min-h-0">
          <TradeLog />
        </section>

        <aside className="flex flex-col min-h-0">
          <MessageChannel />
        </aside>
      </main>

      <MetricsPanel />
    </div>
  );
}

export default App;
