import { useCallback } from 'react';
import { fetchArchive } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useArchiveProducts(route) {
  const loadArchive = useCallback(
    () => fetchArchive(route),
    [route],
  );
  const state = useAsyncResource(loadArchive, {
    dateKey: '',
    products: [],
  }, Boolean(route?.year && route?.month && route?.day));

  return {
    archive: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
