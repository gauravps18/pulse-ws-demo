import { describe, it, expect, vi } from 'vitest';
import { MessageQueue } from './messageQueue';

describe('MessageQueue', () => {
  it('enqueues and flushes in FIFO order', () => {
    const q = new MessageQueue();
    q.enqueue('a');
    q.enqueue('b');
    q.enqueue('c');

    const received: string[] = [];
    q.flush((p) => received.push(p));
    expect(received).toEqual(['a', 'b', 'c']);
  });

  it('flush empties the queue', () => {
    const q = new MessageQueue();
    q.enqueue('x');
    q.flush(() => {});
    expect(q.size).toBe(0);
  });

  it('respects capacity bound — evicts oldest', () => {
    const q = new MessageQueue(3);
    q.enqueue('1');
    q.enqueue('2');
    q.enqueue('3');
    q.enqueue('4');
    expect(q.size).toBe(3);
    const received: string[] = [];
    q.flush((p) => received.push(p));
    expect(received).toEqual(['2', '3', '4']);
  });

  it('clear empties the queue', () => {
    const q = new MessageQueue();
    q.enqueue('a');
    q.clear();
    expect(q.size).toBe(0);
    const spy = vi.fn();
    q.flush(spy);
    expect(spy).not.toHaveBeenCalled();
  });
});
