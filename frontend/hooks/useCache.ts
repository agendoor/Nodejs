import { useState, useEffect, useCallback } from 'react';

interface CacheOptions {
  key: string;
  ttl?: number;
  refreshInterval?: number;
}

interface CacheData<T> {
  data: T | null;
  timestamp: number;
}

export function useCache<T>(options: CacheOptions) {
  const { key, ttl = 5 * 60 * 1000, refreshInterval } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const isCacheValid = useCallback((cachedData: CacheData<T>): boolean => {
    if (!cachedData || !cachedData.timestamp) return false;
    const now = Date.now();
    return (now - cachedData.timestamp) < ttl;
  }, [ttl]);

  const getCachedData = useCallback((): T | null => {
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return null;

      const cachedData: CacheData<T> = JSON.parse(cached);
      if (isCacheValid(cachedData)) {
        setLastUpdated(new Date(cachedData.timestamp));
        return cachedData.data;
      }
      
      localStorage.removeItem(key);
      return null;
    } catch (error) {
      console.error('Erro ao ler cache:', error);
      return null;
    }
  }, [key, isCacheValid]);

  const setCachedData = useCallback((newData: T) => {
    try {
      const cacheData: CacheData<T> = {
        data: newData,
        timestamp: Date.now()
      };
      localStorage.setItem(key, JSON.stringify(cacheData));
      setData(newData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Erro ao salvar cache:', error);
    }
  }, [key]);

  const clearCache = useCallback(() => {
    try {
      localStorage.removeItem(key);
      setData(null);
      setLastUpdated(null);
    } catch (error) {
      console.error('Erro ao limpar cache:', error);
    }
  }, [key]);

  useEffect(() => {
    const cached = getCachedData();
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [getCachedData]);

  useEffect(() => {
    if (!refreshInterval) return;

    const interval = setInterval(() => {
      setLoading(true);
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  return {
    data,
    setData: setCachedData,
    clearCache,
    loading,
    lastUpdated,
    isStale: !isCacheValid({ data, timestamp: lastUpdated?.getTime() || 0 })
  };
}
