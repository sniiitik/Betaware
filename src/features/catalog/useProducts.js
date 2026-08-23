import { useCallback } from 'react';
import { fetchProducts } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useProducts() {
  const loadProducts = useCallback(() => fetchProducts(), []);
  const state = useAsyncResource(loadProducts, []);

  return {
    products: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
