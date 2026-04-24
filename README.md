# Pulse — Real-Time Communication Dashboard

A frontend engineering demo showcasing WebSocket architecture, real-time state management, event-driven UI, and performance optimization patterns — purpose-built to demonstrate production-grade thinking.

---

## Overview

**Pulse** is a high-performance real-time dashboard that aggregates live data streams from multiple public WebSocket APIs into a single, unified interface. It demonstrates the same architectural challenges found in next-generation communication platforms: real-time message handling, complex state synchronization, resilient connection management, and event-driven UI at scale.

---

## Live Data Sources

| Feed | WebSocket Endpoint | Data |
|------|--------------------|------|
| CoinCap | `wss://ws.coincap.io/prices?assets=bitcoin,ethereum,solana` | Live crypto price ticks |
| Binance | `wss://stream.binance.com:9443/ws/btcusdt@trade` | BTC/USDT trade executions |
| Echo channel | `wss://echo.websocket.org` | Bidirectional message echo |

All APIs are free, use secure `wss://`, and require no authentication.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| State — server | Zustand 5 |
| State — UI | React local state / `useReducer` |
| Styling | Tailwind CSS 3 |
| Unit tests | Vitest + React Testing Library |
| E2E tests | Playwright |
| Linting | ESLint + Prettier |

---

## Project Structure

```
src/
├── hooks/
│   ├── useWebSocket.ts          # Core WS hook — lifecycle, reconnection, backoff
│   ├── usePriceFeed.ts          # CoinCap price stream
│   ├── useTradeStream.ts        # Binance trade executions
│   ├── useMessageChannel.ts     # Echo/bidirectional channel
│   └── useConnectionStatus.ts  # Aggregated multi-connection health
├── store/
│   ├── connectionStore.ts       # Zustand — per-feed health (readyState, latency, reconnects)
│   ├── priceStore.ts            # Zustand — normalized price state with delta tracking
│   ├── tradeStore.ts            # Zustand — rolling trade log (ring buffer, capped at 200)
│   └── messageStore.ts          # Zustand — message thread with optimistic updates
├── components/
│   ├── ConnectionBar/           # Live status indicators per feed
│   ├── PriceTicker/             # Animated price tiles + SVG sparklines
│   ├── TradeLog/                # Virtualized scrolling trade list with pause/resume
│   ├── MessageChannel/          # Send/receive chat interface (echo demo)
│   └── MetricsPanel/            # Messages/sec, latency, reconnect count
├── lib/
│   ├── websocket/
│   │   ├── reconnectStrategy.ts # Exponential backoff with jitter
│   │   └── messageQueue.ts      # Outbound queue — buffers sends during reconnect
│   └── utils/
│       ├── formatPrice.ts
│       └── ringBuffer.ts        # Fixed-size circular buffer for trade log
├── types/
│   ├── connection.types.ts
│   ├── price.types.ts
│   ├── trade.types.ts
│   └── message.types.ts
└── App.tsx
```

---

## Core Architecture

### `useWebSocket` — the core hook

All other hooks compose from this. It manages the full WebSocket lifecycle and exposes a stable API surface:

```typescript
interface UseWebSocketOptions<T> {
  url: string;
  onMessage: (data: T) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  reconnect?: boolean;      // default: true
  maxRetries?: number;      // default: 10
  protocols?: string | string[];
}

interface UseWebSocketReturn {
  readyState: number;
  sendMessage: (data: string | object) => void;
  disconnect: () => void;
  reconnectCount: number;
  latencyMs: number | null;
}
```

Key implementation details:
- `useRef` for the WebSocket instance — never stored in state to avoid spurious re-renders
- Cleanup in `useEffect` return prevents memory leaks and handles React StrictMode double-invoke
- JSON serialization/deserialization handled inside the hook
- Ping/pong latency measurement via `performance.now()` on a 10-second interval
- Outbound `MessageQueue` buffers sends while the socket is reconnecting; flushed on `onopen`

### Reconnection strategy (`reconnectStrategy.ts`)

Exponential backoff with jitter, capped at 30 seconds:

```
attempt 1 → 1s  + rand(0–1s)
attempt 2 → 2s  + rand(0–1s)
attempt 3 → 4s  + rand(0–1s)
attempt N → min(2^(N-1) × 1000ms, 30s) + rand(0–1s)
max retries: 10, then surfaces a permanent FAILED state
```

### State management

Hard boundary between server state and UI state — mirrors the React Query / Redux Toolkit pattern:

| State type | Owner | Examples |
|------------|-------|---------|
| Server / stream | Zustand stores | Prices, trades, messages, connection health |
| UI / ephemeral | React local state | Input value, pause toggle, panel open/closed |

Fine-grained Zustand selectors prevent unnecessary re-renders:

```typescript
// Re-renders only when bitcoin price changes
const btcPrice = usePriceStore(state => state.prices['bitcoin']?.current);
```

### Trade log — ring buffer

`tradeStore` uses a fixed-size circular buffer (`ringBuffer.ts`) capped at 200 entries. Oldest trades are evicted automatically, keeping memory usage constant regardless of stream duration. The `TradeLog` component virtualizes the list with `react-window`, rendering only visible rows.

### Message channel — optimistic updates

Mirrors how production messaging systems (Slack, etc.) handle send → ack flows:

```
User sends message
  → Added to store with status: 'pending', tempId assigned
  → sendMessage() dispatched via useWebSocket
  → On echo received: status → 'delivered', tempId replaced
  → On timeout (3s): status → 'failed', retry button shown
```

### Connection status bar

Persistent bar showing live health for every feed:

```
● CoinCap    OPEN    32ms   ↺ 0
● Binance    OPEN    18ms   ↺ 0
● Echo       CLOSED   —     ↺ 3   [Reconnecting in 4s...]
```

States: `CONNECTING` (amber), `OPEN` (green), `CLOSING` (amber), `CLOSED` (red), `FAILED` (red, no retry).

---

## Resilience Patterns

| Pattern | Where |
|---------|-------|
| Exponential backoff + jitter | `reconnectStrategy.ts` |
| Outbound message queue | `messageQueue.ts` — flushes on reconnect |
| Graceful degradation | Price tiles show stale indicator if feed silent > 5s |
| React StrictMode safe | Intentional-close flag prevents spurious reconnects on double-invoke |
| Memory-bounded stream | Ring buffer evicts oldest trades at capacity |

---

## Testing

**Unit tests (Vitest):**
- `reconnectStrategy` — backoff intervals and jitter bounds
- `ringBuffer` — eviction, capacity, iteration order
- Zustand stores — state transitions for price / trade / message actions

**E2E tests (Playwright — Chromium):**
- Connection lifecycle: connect, receive message, disconnect, assert reconnect UI
- Message send → echo → delivery confirmation
- Trade log pause / resume — buffer continues filling while paused

---

## Getting Started

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Run unit tests
yarn test

# Run unit tests in watch mode
yarn test:watch

# Run E2E tests (requires a production build)
yarn build
yarn test:e2e

# Preview production build
yarn preview
```

---

## Performance Targets

| Metric | Target |
|--------|--------|
| React re-renders per price tick | ≤ 3 (only affected tiles) |
| Trade log DOM nodes | ≤ 20 (virtualized) |
| Echo round-trip latency | < 100ms on stable connection |
| Bundle size (gzipped) | < 80KB |
| Lighthouse Performance score | ≥ 90 |
