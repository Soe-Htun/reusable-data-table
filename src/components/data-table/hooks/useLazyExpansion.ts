import { useCallback, useEffect, useRef, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

interface LazyEntry<C> {
  status: Status;
  data?: C;
  error?: unknown;
}

// Per-row lazy loading for on-demand rows: caches, tracks status, de-dupes, exposes retry.
export function useLazyExpansion<C>(fetcher: (rowId: string) => Promise<C>) {
  const [entries, setEntries] = useState<Record<string, LazyEntry<C>>>({});
  const inFlight = useRef<Set<string>>(new Set());

  // keep the latest fetcher without changing `load`'s identity
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const load = useCallback((rowId: string) => {
    setEntries((prev) => {
      const existing = prev[rowId];
      // don't refetch a successful or in-progress row
      if (existing?.status === "success" || existing?.status === "loading") {
        return prev;
      }
      return { ...prev, [rowId]: { status: "loading" } };
    });

    if (inFlight.current.has(rowId)) return;
    inFlight.current.add(rowId);

    fetcherRef
      .current(rowId)
      .then((data) => {
        setEntries((prev) => ({ ...prev, [rowId]: { status: "success", data } }));
      })
      .catch((error) => {
        setEntries((prev) => ({ ...prev, [rowId]: { status: "error", error } }));
      })
      .finally(() => {
        inFlight.current.delete(rowId);
      });
  }, []);

  /** Clear an entry and refetch (used by the error state's retry). */
  const retry = useCallback(
    (rowId: string) => {
      setEntries((prev) => {
        const next = { ...prev };
        delete next[rowId];
        return next;
      });
      inFlight.current.delete(rowId);
      load(rowId);
    },
    [load],
  );

  const getEntry = useCallback(
    (rowId: string): LazyEntry<C> => entries[rowId] ?? { status: "idle" },
    [entries],
  );

  return { load, retry, getEntry };
}
