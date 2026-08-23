import { useCallback, useState } from 'react';
import { fetchMySubmissions } from '../catalog/api';
import { useAsyncResource } from '../catalog/useAsyncResource';

export function useMySubmissions(enabled) {
  const [refreshToken, setRefreshToken] = useState(0);
  const loadSubmissions = useCallback(() => fetchMySubmissions(), [refreshToken]);
  const state = useAsyncResource(loadSubmissions, [], enabled);

  return {
    submissions: state.data,
    error: state.error,
    isLoading: state.isLoading,
    refresh: () => setRefreshToken((value) => value + 1),
  };
}
