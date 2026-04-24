import { useCallback, useEffect, useRef, useState } from 'react';
import { nextBackoffMs } from '../lib/websocket/reconnectStrategy';
import { MessageQueue } from '../lib/websocket/messageQueue';

export interface UseWebSocketOptions<T> {
  url: string;
  onMessage: (data: T) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  reconnect?: boolean;
  maxRetries?: number;
  protocols?: string | string[];
}

export interface UseWebSocketReturn {
  readyState: number;
  sendMessage: (data: string | object) => void;
  disconnect: () => void;
  reconnectCount: number;
  latencyMs: number | null;
}

export function useWebSocket<T = unknown>({
  url,
  onMessage,
  onOpen,
  onClose,
  onError,
  reconnect = true,
  maxRetries = 10,
  protocols,
}: UseWebSocketOptions<T>): UseWebSocketReturn {
  const wsRef = useRef<WebSocket | null>(null);
  const intentionalRef = useRef(false);
  const attemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latencyProbeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const queueRef = useRef(new MessageQueue());
  const pingTimeRef = useRef<number | null>(null);
  const connectFnRef = useRef<() => void>(() => {});

  const onMessageRef = useRef(onMessage);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onOpenRef.current = onOpen;
    onCloseRef.current = onClose;
    onErrorRef.current = onError;
  });

  const [readyState, setReadyState] = useState<number>(WebSocket.CONNECTING);
  const [reconnectCount, setReconnectCount] = useState(0);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  useEffect(() => {
    function clearTimers() {
      if (retryTimerRef.current !== null) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      if (latencyProbeRef.current !== null) {
        clearInterval(latencyProbeRef.current);
        latencyProbeRef.current = null;
      }
    }

    function connect() {
      if (wsRef.current) {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
      }

      const ws = new WebSocket(url, protocols);
      wsRef.current = ws;
      setReadyState(WebSocket.CONNECTING);

      ws.onopen = () => {
        attemptRef.current = 0;
        setReadyState(WebSocket.OPEN);
        queueRef.current.flush((payload) => ws.send(payload));

        latencyProbeRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            pingTimeRef.current = performance.now();
            try {
              ws.send(JSON.stringify({ type: 'ping', t: pingTimeRef.current }));
            } catch {
              // send failed; ok to ignore
            }
          }
        }, 10_000);

        onOpenRef.current?.();
      };

      ws.onmessage = (event: MessageEvent) => {
        let parsed: T;
        try {
          parsed = JSON.parse(event.data as string) as T;
        } catch {
          parsed = event.data as unknown as T;
        }

        if (
          parsed !== null &&
          typeof parsed === 'object' &&
          'type' in parsed &&
          (parsed as { type: string }).type === 'pong' &&
          pingTimeRef.current !== null
        ) {
          setLatencyMs(Math.round(performance.now() - pingTimeRef.current));
          pingTimeRef.current = null;
          return;
        }

        onMessageRef.current(parsed);
      };

      ws.onclose = (event: CloseEvent) => {
        clearTimers();
        setReadyState(WebSocket.CLOSED);
        onCloseRef.current?.(event);

        if (!intentionalRef.current && reconnect && attemptRef.current < maxRetries) {
          attemptRef.current++;
          setReconnectCount((c) => c + 1);
          const delay = nextBackoffMs(attemptRef.current);
          retryTimerRef.current = setTimeout(() => {
            connectFnRef.current();
          }, delay);
        }
      };

      ws.onerror = (event: Event) => {
        onErrorRef.current?.(event);
      };
    }

    connectFnRef.current = connect;
    intentionalRef.current = false;
    connect();

    return () => {
      intentionalRef.current = true;
      clearTimers();
      if (wsRef.current) {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
    // stable deps: url/protocols/reconnect/maxRetries changing should recreate the socket
  }, [url, protocols, reconnect, maxRetries]);

  const sendMessage = useCallback((data: string | object) => {
    const payload = typeof data === 'string' ? data : JSON.stringify(data);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(payload);
    } else {
      queueRef.current.enqueue(payload);
    }
  }, []);

  const disconnect = useCallback(() => {
    intentionalRef.current = true;
    if (retryTimerRef.current !== null) clearTimeout(retryTimerRef.current);
    if (latencyProbeRef.current !== null) clearInterval(latencyProbeRef.current);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setReadyState(WebSocket.CLOSED);
  }, []);

  return { readyState, sendMessage, disconnect, reconnectCount, latencyMs };
}
