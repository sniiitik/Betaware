import { useCallback, useState } from 'react';
import { approveSubmission, fetchSubmissions, rejectSubmission, transitionSubmission } from '../catalog/api';
import { useAsyncResource } from '../catalog/useAsyncResource';

export function useAdminSubmissions(enabled) {
  const [refreshToken, setRefreshToken] = useState(0);

  const loadSubmissions = useCallback(() => fetchSubmissions(), [refreshToken]);
  const state = useAsyncResource(loadSubmissions, [], enabled);

  async function runAction(action, id) {
    await action(id);
    setRefreshToken((value) => value + 1);
  }

  return {
    submissions: state.data,
    error: state.error,
    isLoading: state.isLoading,
    approve: (id) => runAction(approveSubmission, id),
    reject: (id) => runAction(rejectSubmission, id),
    transition: (id, input) => runAction(() => transitionSubmission(id, input), id),
  };
}
