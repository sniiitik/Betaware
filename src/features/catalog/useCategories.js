import { useCallback } from 'react';
import { fetchCategories } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useCategories() {
  const loadCategories = useCallback(() => fetchCategories(), []);
  const state = useAsyncResource(loadCategories, []);

  return {
    categories: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
