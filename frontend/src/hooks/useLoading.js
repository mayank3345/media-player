import { useCallback, useRef, useState } from 'react';

export default function useLoading() {
  const pendingCount = useRef(0);
  const [loading, setLoading] = useState(false);

  const runWithLoader = useCallback(async (action) => {
    pendingCount.current += 1;
    setLoading(true);
    try {
      return await action();
    } finally {
      pendingCount.current -= 1;
      setLoading(pendingCount.current > 0);
    }
  }, []);

  return { loading, runWithLoader };
}
