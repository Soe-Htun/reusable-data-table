import { useCallback, useMemo } from "react";

import type {
  ColumnDef,
  DataTableProps,
  PaginationState,
  SortState,
} from "../types";
import { DEFAULT_PAGE_SIZE_OPTIONS } from "../constants";
import { clampPage, sortRows } from "../utils";
import { useControllableState } from "./useControllableState";

/** Headless brain: takes props, returns the resolved view model + setters. */
export function useDataTable<T>(props: DataTableProps<T>) {
  const {
    data,
    columns,
    getRowId,
    enablePagination = true,
    manualSorting = false,
    manualPagination = false,
    totalItems,
    pageSizeOptions = [...DEFAULT_PAGE_SIZE_OPTIONS],
  } = props;

  // ---- Sort state ----------------------------------------------------------
  const [sort, setSort] = useControllableState<SortState | null>({
    controlled: props.sort === undefined ? undefined : props.sort,
    defaultValue: props.defaultSort ?? null,
    onChange: props.onSortChange,
  });

  /** Cycle a column header: none -> asc -> desc -> none. */
  const toggleSort = useCallback(
    (columnId: string) => {
      setSort((prev) => {
        if (!prev || prev.columnId !== columnId) {
          return { columnId, direction: "asc" };
        }
        if (prev.direction === "asc") {
          return { columnId, direction: "desc" };
        }
        return null; // was desc -> clear
      });
    },
    [setSort],
  );

  // ---- Pagination state ----------------------------------------------------
  const [pagination, setPagination] = useControllableState<PaginationState>({
    controlled: props.pagination,
    defaultValue:
      props.defaultPagination ?? { page: 1, pageSize: pageSizeOptions[0] ?? 10 },
    onChange: props.onPaginationChange,
  });

  // ---- Expansion state -----------------------------------------------------
  const [expandedRowIds, setExpandedRowIds] = useControllableState<
    ReadonlySet<string>
  >({
    controlled: props.expandedRowIds,
    defaultValue: props.defaultExpandedRowIds ?? new Set<string>(),
    onChange: props.onExpandedChange as
      | ((v: ReadonlySet<string>) => void)
      | undefined,
  });

  const toggleExpanded = useCallback(
    (rowId: string) => {
      setExpandedRowIds((prev) => {
        const next = new Set(prev);
        if (next.has(rowId)) next.delete(rowId);
        else next.add(rowId);
        return next;
      });
    },
    [setExpandedRowIds],
  );

  // ---- Derive the visible rows --------------------------------------------
  // Sorting first, then pagination — each step short-circuits in manual mode.
  const sortedRows = useMemo(() => {
    if (manualSorting || !sort || !sort.columnId) return data;
    return sortRows(data, columns as ColumnDef<T>[], sort.columnId, sort.direction);
  }, [data, columns, sort, manualSorting]);

  const resolvedTotal = manualPagination
    ? totalItems ?? data.length
    : sortedRows.length;

  const pageCount = enablePagination
    ? Math.max(1, Math.ceil(resolvedTotal / pagination.pageSize))
    : 1;

  // Guard against an out-of-range page (e.g. after the dataset shrinks).
  const safePage = clampPage(pagination.page, pageCount);

  const visibleRows = useMemo(() => {
    if (!enablePagination || manualPagination) return sortedRows;
    const start = (safePage - 1) * pagination.pageSize;
    return sortedRows.slice(start, start + pagination.pageSize);
  }, [sortedRows, enablePagination, manualPagination, safePage, pagination.pageSize]);

  const setPage = useCallback(
    (page: number) => setPagination((prev) => ({ ...prev, page })),
    [setPagination],
  );

  const setPageSize = useCallback(
    (pageSize: number) =>
      // reset to page 1 whenever the size changes to keep the offset valid
      setPagination(() => ({ page: 1, pageSize })),
    [setPagination],
  );

  return {
    // data
    visibleRows,
    getRowId,
    // sort
    sort,
    toggleSort,
    // pagination
    pagination: { ...pagination, page: safePage },
    pageCount,
    totalItems: resolvedTotal,
    pageSizeOptions,
    setPage,
    setPageSize,
    enablePagination,
    // expansion
    expandedRowIds,
    toggleExpanded,
  };
}

export type DataTableModel<T> = ReturnType<typeof useDataTable<T>>;
