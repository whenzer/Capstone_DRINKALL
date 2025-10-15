// Lightweight localStorage cache with TTL and safe parsing
// Provides simple helpers used by ShopPage for fast initial load

export interface CacheEntry<T> {
  data: T;
  expiry: number; // epoch ms when data becomes stale
}

const now = () => Date.now();

export function getCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (!entry || typeof entry.expiry !== 'number') return null;
    if (now() > entry.expiry) {
      // Expired; cleanup and treat as missing
      localStorage.removeItem(key);
      return null;
    }
    return entry.data as T;
  } catch {
    return null;
  }
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  try {
    const entry: CacheEntry<T> = {
      data: value,
      expiry: now() + ttlMs,
    };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage exceptions (e.g., quota exceeded or disabled)
  }
}

// Convenience: return possibly-stale data without removing it, useful for SWR
export function getMaybeStale<T>(key: string): { data: T | null; expired: boolean } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { data: null, expired: false };
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (!entry || typeof entry.expiry !== 'number') return { data: null, expired: false };
    const expired = now() > entry.expiry;
    return { data: entry.data as T, expired };
  } catch {
    return { data: null, expired: false };
  }
}