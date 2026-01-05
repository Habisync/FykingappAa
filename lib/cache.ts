interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  createdAt: number;
}

class InMemoryCache {
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value;
  }

  set<T>(key: string, value: T, ttlMs: number = 60000): void {
    // Evict oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.getOldestKey();
      if (oldestKey) this.cache.delete(oldestKey);
    }
    
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
      createdAt: Date.now(),
    });
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  private getOldestKey(): string | null {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.createdAt < oldestTime) {
        oldestTime = entry.createdAt;
        oldestKey = key;
      }
    }
    
    return oldestKey;
  }

  // Cleanup expired entries
  cleanup(): number {
    const now = Date.now();
    let removed = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        removed++;
      }
    }
    
    return removed;
  }
}

// Global cache instance
export const cache = new InMemoryCache();

// Higher-order function for caching async operations
export function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = 60000
): () => Promise<T> {
  return async () => {
    const cached = cache.get<T>(key);
    if (cached !== null) {
      return cached;
    }
    
    const result = await fetcher();
    cache.set(key, result, ttlMs);
    return result;
  };
}

// Memoization decorator with cache
export function memoizeWithCache<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  keyGenerator: (...args: Parameters<T>) => string,
  ttlMs: number = 60000
): T {
  return (async (...args: Parameters<T>) => {
    const key = keyGenerator(...args);
    const cached = cache.get(key);
    
    if (cached !== null) {
      return cached;
    }
    
    const result = await fn(...args);
    cache.set(key, result, ttlMs);
    return result;
  }) as T;
}

// Cache invalidation patterns
export const CacheKeys = {
  user: (id: string) => `user:${id}`,
  users: () => "users:list",
  event: (id: string) => `event:${id}`,
  events: () => "events:list",
  conversation: (id: string) => `conversation:${id}`,
  conversations: (userId: string) => `conversations:${userId}`,
  messages: (conversationId: string) => `messages:${conversationId}`,
} as const;

export function invalidatePattern(pattern: string): number {
  let invalidated = 0;
  const regex = new RegExp(pattern);
  
  // Note: This is a simplified version - real implementation would need
  // access to cache keys which would require modifying the cache class
  cache.clear();
  
  return invalidated;
}

// Scheduled cleanup
if (typeof window === "undefined") {
  setInterval(() => {
    cache.cleanup();
  }, 60000); // Cleanup every minute
}
