import { useCallback } from 'react';
import { fetchProduct } from './api';
import { useAsyncResource } from './useAsyncResource';

export function useProduct(slug) {
  const loadProduct = useCallback(() => fetchProduct(slug), [slug]);
  const state = useAsyncResource(loadProduct, null, Boolean(slug));

  return {
    product: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
