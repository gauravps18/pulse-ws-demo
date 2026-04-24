import { describe, it, expect } from 'vitest';
import { nextBackoffMs } from './reconnectStrategy';

describe('nextBackoffMs', () => {
  it('attempt 1 produces ~1000ms', () => {
    const val = nextBackoffMs(1, { jitterMs: 0 });
    expect(val).toBe(1000);
  });

  it('attempt 2 produces ~2000ms', () => {
    const val = nextBackoffMs(2, { jitterMs: 0 });
    expect(val).toBe(2000);
  });

  it('doubles each attempt', () => {
    const vals = [1, 2, 3, 4].map((a) => nextBackoffMs(a, { jitterMs: 0 }));
    expect(vals).toEqual([1000, 2000, 4000, 8000]);
  });

  it('caps at 30 000ms', () => {
    const val = nextBackoffMs(20, { jitterMs: 0 });
    expect(val).toBe(30_000);
  });

  it('jitter is within [0, jitterMs)', () => {
    for (let i = 0; i < 50; i++) {
      const base = nextBackoffMs(1, { base: 1000, cap: 30_000, jitterMs: 1000 });
      expect(base).toBeGreaterThanOrEqual(1000);
      expect(base).toBeLessThan(2000);
    }
  });
});
