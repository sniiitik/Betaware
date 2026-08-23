import { useEffect, useMemo, useState } from 'react';
import { getRoute } from './navigation';

export function useRoute() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const syncRoute = () => setPathname(window.location.pathname);

    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  return useMemo(() => getRoute(pathname), [pathname]);
}
