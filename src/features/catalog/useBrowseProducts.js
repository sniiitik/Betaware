import { useCallback } from 'react';
import { fetchBrowseProducts } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useBrowseProducts(filters) {
  const loadBrowse = useCallback(() => fetchBrowseProducts(filters), [filters]);
  const state = useAsyncResource(loadBrowse, {
    products: [],
    total: 0,
    filters: {},
  });

  return {
    catalog: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
