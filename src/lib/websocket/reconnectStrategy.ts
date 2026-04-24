interface BackoffOptions {
  base?: number;
  cap?: number;
  jitterMs?: number;
}

export function nextBackoffMs(
  attempt: number,
  { base = 1000, cap = 30_000, jitterMs = 1000 }: BackoffOptions = {},
): number {
  const exponential = base * Math.pow(2, attempt - 1);
  const capped = Math.min(exponential, cap);
  const jitter = Math.random() * jitterMs;
  return capped + jitter;
}
