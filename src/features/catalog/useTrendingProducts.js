import { useCallback } from 'react';
import { fetchTrending } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useTrendingProducts(range) {
  const loadTrending = useCallback(() => fetchTrending(range), [range]);
  const state = useAsyncResource(loadTrending, {
    range,
    products: [],
  });

  return {
    trending: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
