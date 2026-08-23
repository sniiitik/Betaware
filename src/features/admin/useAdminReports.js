import { useCallback, useState } from 'react';
import { fetchAdminReports, resolveAdminReport } from '../catalog/api';
import { useAsyncResource } from '../catalog/useAsyncResource';

export function useAdminReports(enabled = true) {
  const [version, setVersion] = useState(0);
  const load = useCallback(() => enabled ? fetchAdminReports() : Promise.resolve([]), [enabled, version]);
  const state = useAsyncResource(load, []);

  async function resolve(id, input) {
    const report = await resolveAdminReport(id, input);
    setVersion((value) => value + 1);
    return report;
  }

  return { reports: state.data, error: state.error, isLoading: state.isLoading, resolve };
}
