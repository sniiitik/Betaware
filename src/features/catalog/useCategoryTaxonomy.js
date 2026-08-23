import { useCallback } from 'react';
import { fetchCategoryTaxonomy } from './api';
import { useAsyncResource } from './useAsyncResource';

const initialValue = {
  groups: [],
  trendingTopics: [],
  totalGroups: 0,
  totalTopics: 0,
};

export function useCategoryTaxonomy() {
  const loadTaxonomy = useCallback(() => fetchCategoryTaxonomy(), []);
  const state = useAsyncResource(loadTaxonomy, initialValue);

  return {
    taxonomy: state.data,
    error: state.error,
    isLoading: state.isLoading,
  };
}
