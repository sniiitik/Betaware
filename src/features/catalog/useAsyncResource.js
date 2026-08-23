import { useEffect, useState } from 'react';

export function useAsyncResource(load, initialValue, enabled = true) {
  const [state, setState] = useState({
    data: initialValue,
    error: null,
    isLoading: enabled,
  });

  useEffect(() => {
    if (!enabled) {
      setState({
        data: initialValue,
        error: null,
        isLoading: false,
      });
      return undefined;
    }

    let active = true;

    setState((current) => ({
      data: current.data,
      error: null,
      isLoading: true,
    }));

    load()
      .then((data) => {
        if (!active) {
          return;
        }

        setState({
          data,
          error: null,
          isLoading: false,
        });
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        setState({
          data: initialValue,
          error,
          isLoading: false,
        });
      });

    return () => {
      active = false;
    };
  }, [enabled, load]);

  return state;
}
