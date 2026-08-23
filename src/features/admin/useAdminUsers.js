import { useCallback, useState } from 'react';
import { fetchAdminUsers, updateAdminUserRole } from '../catalog/api';
import { useAsyncResource } from '../catalog/useAsyncResource';

export function useAdminUsers(enabled) {
  const [refreshToken, setRefreshToken] = useState(0);
  const loadUsers = useCallback(() => fetchAdminUsers(), [refreshToken]);
  const state = useAsyncResource(loadUsers, [], enabled);

  async function updateRole(id, role) {
    await updateAdminUserRole(id, role);
    setRefreshToken((value) => value + 1);
  }

  return {
    users: state.data,
    error: state.error,
    isLoading: state.isLoading,
    updateRole,
  };
}
