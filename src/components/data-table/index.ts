// Public API of the DataTable package — import from here.
export { DataTable } from "./DataTable";
export { Pagination } from "./Pagination";
export { useDataTable } from "./hooks/useDataTable";
export { useLazyExpansion } from "./hooks/useLazyExpansion";
export { useControllableState } from "./hooks/useControllableState";

export type {
  ColumnDef,
  ColumnAlign,
  PinnedSide,
  DataTableProps,
  SortState,
  SortDirection,
  PaginationState,
} from "./types";

export { defaultCompare, sortRows } from "./utils";
