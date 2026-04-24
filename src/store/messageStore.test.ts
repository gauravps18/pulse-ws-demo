import { describe, it, expect, beforeEach } from 'vitest';
import { useMessageStore } from './messageStore';
import type { Message } from '../types/message.types';

beforeEach(() => {
  useMessageStore.getState().clear();
});

const makeMsg = (tempId: string): Message => ({
  id: tempId,
  tempId,
  content: 'hello',
  direction: 'sent',
  status: 'pending',
  timestamp: Date.now(),
});

describe('messageStore', () => {
  it('addPending appends message', () => {
    useMessageStore.getState().addPending(makeMsg('t1'));
    expect(useMessageStore.getState().messages).toHaveLength(1);
    expect(useMessageStore.getState().messages[0]!.status).toBe('pending');
  });

  it('markDelivered transitions status', () => {
    useMessageStore.getState().addPending(makeMsg('t1'));
    useMessageStore.getState().markDelivered('t1', 'server-id-1');
    const msg = useMessageStore.getState().messages[0]!;
    expect(msg.status).toBe('delivered');
    expect(msg.id).toBe('server-id-1');
  });

  it('markFailed transitions status', () => {
    useMessageStore.getState().addPending(makeMsg('t2'));
    useMessageStore.getState().markFailed('t2');
    expect(useMessageStore.getState().messages[0]!.status).toBe('failed');
  });

  it('clear empties messages', () => {
    useMessageStore.getState().addPending(makeMsg('t3'));
    useMessageStore.getState().clear();
    expect(useMessageStore.getState().messages).toHaveLength(0);
  });
});
