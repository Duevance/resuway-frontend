import { useEffect, useState } from "react";
export function useAsync<T>(fn: (s: AbortSignal) => Promise<T>, deps: unknown[] = []) {
  const [s, setS] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    const ac = new AbortController(); setS((x) => ({ ...x, loading: true, error: undefined }));
    fn(ac.signal).then((data) => setS({ data, loading: false }), (e) => { if (!ac.signal.aborted) setS({ loading: false, error: e instanceof Error ? e.message : "Something went wrong." }); });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  return { ...s, reload: () => setN((v) => v + 1) };
}
