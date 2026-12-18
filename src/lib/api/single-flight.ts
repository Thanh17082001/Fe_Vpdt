interface SingleFlightOptions<T> {
  /** How long a settled result keeps being handed to later callers with the same key. */
  reuseMs: number;
  /** Results that must not be reused (failures) are dropped as soon as they settle. */
  isReusable: (value: T) => boolean;
}

/**
 * Runs at most one task per key at a time; callers arriving meanwhile, or shortly after a
 * reusable result, share it instead of starting their own.
 *
 * State lives in this process only: with several server instances each one keeps its own map.
 */
export function createSingleFlight<T>({ reuseMs, isReusable }: SingleFlightOptions<T>) {
  const entries = new Map<string, { promise: Promise<T>; expiresAt: number }>();

  const forget = (key: string, promise: Promise<T>) => {
    if (entries.get(key)?.promise === promise) entries.delete(key);
  };

  return function run(key: string, task: () => Promise<T>): Promise<T> {
    const now = Date.now();
    for (const [entryKey, entry] of entries) {
      if (entry.expiresAt <= now) entries.delete(entryKey);
    }
    const existing = entries.get(key);
    if (existing) return existing.promise;

    const promise: Promise<T> = task().then(
      (value) => {
        if (!isReusable(value)) forget(key, promise);
        return value;
      },
      (error: unknown) => {
        forget(key, promise);
        throw error;
      },
    );
    entries.set(key, { promise, expiresAt: now + reuseMs });
    return promise;
  };
}
