"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DataTable, type PaginationState, type SortState } from "@/components/data-table";
import { useLazyExpansion } from "@/components/data-table";
import { Button } from "@/components/ui/Button";

import { classColumns } from "@/features/timetable/columns";
import type { Attendee, StudioClass } from "@/features/timetable/types";
import { fetchAttendees, fetchClasses } from "@/services/classes.service";

import { OnDemandAttendees } from "./OnDemandAttendees";

// Server-side mode (manual sort + pagination, re-fetched per change) + on-demand
// expansion via useLazyExpansion. "Simulate error" shows the table error + retry.
export function ServerModeTable() {
  const [rows, setRows] = useState<StudioClass[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // one-shot: forces the next fetch to fail, without being an effect dep
  const failNextRef = useRef(false);

  // Controlled table state lives here (server mode).
  const [sort, setSort] = useState<SortState | null>({
    columnId: "time",
    direction: "asc",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    pageSize: 10,
  });

  const lazy = useLazyExpansion<Attendee[]>((id) => fetchAttendees(id));

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const shouldFail = failNextRef.current;
    failNextRef.current = false; // consume the one-shot flag
    try {
      const result = await fetchClasses({
        page: pagination.page,
        pageSize: pagination.pageSize,
        // SortState.columnId can be null ("no sort"); the API wants a concrete key.
        sort:
          sort && sort.columnId
            ? { columnId: sort.columnId, direction: sort.direction }
            : undefined,
        shouldFail,
      });
      setRows(result.rows);
      setTotal(result.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, sort]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            failNextRef.current = true;
            load();
          }}
        >
          Simulate fetch error
        </Button>
        <span className="text-xs text-slate-500">
          Sorting &amp; pagination run on the mock &ldquo;server&rdquo;; attendees load on
          expand.
        </span>
      </div>

      <DataTable<StudioClass>
        aria-label="Class timetable (server-side)"
        data={rows}
        columns={classColumns}
        getRowId={(c) => c.id}
        itemNoun="classes"
        loading={loading}
        error={error ?? undefined}
        onRetry={load}
        // ---- server-side wiring ----
        manualSorting
        manualPagination
        totalItems={total}
        sort={sort}
        onSortChange={setSort}
        pagination={pagination}
        onPaginationChange={setPagination}
        // ---- on-demand expansion ----
        getRowCanExpand={(c) => c.status !== "Cancelled"}
        renderExpanded={(c) => (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Attendees · {c.name}
            </p>
            <OnDemandAttendees
              classId={c.id}
              entry={lazy.getEntry(c.id)}
              onLoad={lazy.load}
              onRetry={lazy.retry}
            />
          </div>
        )}
      />
    </div>
  );
}
