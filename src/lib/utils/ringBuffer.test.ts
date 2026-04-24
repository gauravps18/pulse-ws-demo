import { describe, it, expect, beforeEach } from 'vitest';
import { RingBuffer } from './ringBuffer';

describe('RingBuffer', () => {
  let buf: RingBuffer<number>;

  beforeEach(() => {
    buf = new RingBuffer<number>(4);
  });

  it('starts empty', () => {
    expect(buf.size).toBe(0);
    expect(buf.toArray()).toEqual([]);
  });

  it('fills up to capacity', () => {
    buf.push(1);
    buf.push(2);
    buf.push(3);
    buf.push(4);
    expect(buf.size).toBe(4);
    expect(buf.toArray()).toEqual([1, 2, 3, 4]);
  });

  it('evicts oldest when over capacity', () => {
    buf.push(1);
    buf.push(2);
    buf.push(3);
    buf.push(4);
    buf.push(5);
    expect(buf.size).toBe(4);
    expect(buf.toArray()).toEqual([2, 3, 4, 5]);
  });

  it('maintains insertion order after wrap-around', () => {
    buf.push(1);
    buf.push(2);
    buf.push(3);
    buf.push(4);
    buf.push(5);
    buf.push(6);
    expect(buf.toArray()).toEqual([3, 4, 5, 6]);
  });

  it('toArray does not mutate internal state', () => {
    buf.push(1);
    buf.push(2);
    const arr1 = buf.toArray();
    arr1.push(99);
    expect(buf.toArray()).toEqual([1, 2]);
  });

  it('clear resets state', () => {
    buf.push(1);
    buf.push(2);
    buf.clear();
    expect(buf.size).toBe(0);
    expect(buf.toArray()).toEqual([]);
  });
});
