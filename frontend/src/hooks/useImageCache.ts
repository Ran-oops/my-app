import { useCallback, useRef } from "react";

interface CacheEntry {
  url: string;
  timestamp: number;
}

interface ImageCacheOptions {
  maxSize?: number;
  ttl?: number;
}

/**
 * Hook for caching processed images in memory
 * @param options - Cache configuration options
 * @returns Cache methods
 */
export function useImageCache(options: ImageCacheOptions = {}) {
  const { maxSize = 50, ttl = 5 * 60 * 1000 } = options;

  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const keysRef = useRef<string[]>([]);

  const get = useCallback(
    (key: string): string | null => {
      const entry = cacheRef.current.get(key);

      if (!entry) {
        return null;
      }

      if (Date.now() - entry.timestamp > ttl) {
        cacheRef.current.delete(key);
        keysRef.current = keysRef.current.filter((k) => k !== key);
        return null;
      }

      return entry.url;
    },
    [ttl]
  );

  const set = useCallback(
    (key: string, url: string): void => {
      if (cacheRef.current.size >= maxSize) {
        const oldestKey = keysRef.current[0];
        if (oldestKey) {
          cacheRef.current.delete(oldestKey);
          keysRef.current.shift();
        }
      }

      cacheRef.current.set(key, { url, timestamp: Date.now() });
      keysRef.current.push(key);
    },
    [maxSize]
  );

  const clear = useCallback((): void => {
    cacheRef.current.clear();
    keysRef.current = [];
  }, []);

  const remove = useCallback((key: string): void => {
    cacheRef.current.delete(key);
    keysRef.current = keysRef.current.filter((k) => k !== key);
  }, []);

  const size = useCallback((): number => {
    return cacheRef.current.size;
  }, []);

  return {
    get,
    set,
    clear,
    remove,
    size,
  };
}

export default useImageCache;
