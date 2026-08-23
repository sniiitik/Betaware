import { useCallback } from 'react';
import { fetchCategoryCatalog } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useCategoryCatalog(slug) {
  const loadCategoryCatalog = useCallback(() => fetchCategoryCatalog(slug), [slug]);
  const state = useAsyncResource(loadCategoryCatalog, {
    category: null,
    products: [],
  }, Boolean(slug));

  return {
    categoryCatalog: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
