import { useCallback, useEffect, useRef } from 'react';
import { useWebSocket } from './useWebSocket';
import { useMessageStore } from '../store/messageStore';
import { useConnectionStore } from '../store/connectionStore';
import type { Message } from '../types/message.types';

const ECHO_URL = 'wss://echo.websocket.org/';
const DELIVERY_TIMEOUT_MS = 3000;

interface EchoPayload {
  tempId: string;
  content: string;
  direction: 'sent';
}

export function useMessageChannel() {
  const addPending = useMessageStore((s) => s.addPending);
  const markDelivered = useMessageStore((s) => s.markDelivered);
  const markFailed = useMessageStore((s) => s.markFailed);
  const updateConn = useConnectionStore((s) => s.update);
  const timeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const onMessage = useCallback(
    (data: EchoPayload | string) => {
      const payload = typeof data === 'string'
        ? (JSON.parse(data) as EchoPayload)
        : data;

      if (payload.tempId) {
        markDelivered(payload.tempId, crypto.randomUUID());
        const timer = timeoutsRef.current.get(payload.tempId);
        if (timer !== undefined) {
          clearTimeout(timer);
          timeoutsRef.current.delete(payload.tempId);
        }
      }
    },
    [markDelivered],
  );

  const { readyState, reconnectCount, latencyMs, sendMessage } = useWebSocket<EchoPayload | string>({
    url: ECHO_URL,
    onMessage,
    onError: (e) => updateConn('echo', { lastError: (e as ErrorEvent).message ?? 'error' }),
  });

  useEffect(() => {
    updateConn('echo', { readyState, reconnectCount, latencyMs });
  }, [readyState, reconnectCount, latencyMs, updateConn]);

  const send = useCallback(
    (content: string) => {
      const tempId = crypto.randomUUID();
      const msg: Message = {
        id: tempId,
        tempId,
        content,
        direction: 'sent',
        status: 'pending',
        timestamp: Date.now(),
      };
      addPending(msg);
      sendMessage({ tempId, content, direction: 'sent' });

      const timer = setTimeout(() => {
        markFailed(tempId);
        timeoutsRef.current.delete(tempId);
      }, DELIVERY_TIMEOUT_MS);
      timeoutsRef.current.set(tempId, timer);
    },
    [addPending, sendMessage, markFailed],
  );

  return { send, readyState };
}
