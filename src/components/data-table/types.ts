import type { ReactNode } from "react";

export type ColumnAlign = "left" | "center" | "right";

/** Only "left" is implemented, but left open for a future "right". */
export type PinnedSide = "left";

/** A single column. The table is driven by an array of these — never hard-coded. */
export interface ColumnDef<T> {
  /** Stable, unique id — used as React key and sort key. */
  id: string;

  /** Header content: a string or any node. */
  header: ReactNode;

  /** Comparable value for sorting + default cell text. */
  accessor?: (row: T) => unknown;

  /** Custom cell renderer. Falls back to `String(accessor(row))`. */
  cell?: (row: T, row_index: number) => ReactNode;

  /** Clickable header to sort. Needs `accessor` or `sortFn`. */
  sortable?: boolean;

  /** Custom comparator. Defaults to a shared numbers/dates/strings compare. */
  sortFn?: (a: T, b: T) => number;

  /** Fixed width, e.g. `220` (px) or `"20%"`. */
  width?: number | string;

  /** Minimum width — handy for pinned columns. */
  minWidth?: number | string;

  /** Pin the column so it survives horizontal scroll. */
  pinned?: PinnedSide;

  /** Text alignment. Defaults to "left". */
  align?: ColumnAlign;
}

export type SortDirection = "asc" | "desc";

/** Current sort. `columnId: null` means no sort (natural order). */
export interface SortState {
  columnId: string | null;
  direction: SortDirection;
}

export interface PaginationState {
  /** 1-based page index. */
  page: number;
  pageSize: number;
}

export interface DataTableProps<T> {
  /** Rows to render. In server mode this is only the current page. */
  data: T[];

  /** Column definitions, in display order. */
  columns: ColumnDef<T>[];

  /** Stable id per row — for keys and expansion tracking. */
  getRowId: (row: T) => string;

  // ---- Status states ----

  /** Show skeleton rows matching the column layout. */
  loading?: boolean;

  /** When truthy, renders the error state instead of the body. */
  error?: ReactNode;

  /** Called by the error state's "Try again" button. */
  onRetry?: () => void;

  /** Custom empty-state node. A default is used otherwise. */
  emptyState?: ReactNode;

  /** Skeleton rows to show while loading. Defaults to `pageSize`. */
  skeletonRowCount?: number;

  // ---- Sorting (controlled OR uncontrolled) ----

  /** Controlled sort. Pair with `onSortChange`. */
  sort?: SortState | null;

  /** Initial sort for uncontrolled mode. */
  defaultSort?: SortState | null;

  /** Emitted on every sort change (both modes). */
  onSortChange?: (sort: SortState | null) => void;

  /** Server-side sorting: the table won't sort `data`; parent supplies sorted rows. */
  manualSorting?: boolean;

  // ---- Pagination (controlled OR uncontrolled) ----

  /** Turn pagination UI + slicing on. Defaults to `true`. */
  enablePagination?: boolean;

  /** Controlled pagination. Pair with `onPaginationChange`. */
  pagination?: PaginationState;

  /** Initial pagination for uncontrolled mode. */
  defaultPagination?: PaginationState;

  /** Emitted on page / page-size changes (both modes). */
  onPaginationChange?: (pagination: PaginationState) => void;

  /** Server-side pagination: the table won't slice `data`. Provide `totalItems`. */
  manualPagination?: boolean;

  /** Total row count across all pages — required for `manualPagination`. */
  totalItems?: number;

  /** Selectable page sizes. Defaults to `[5, 10, 20, 50]`. */
  pageSizeOptions?: number[];

  /** Plural noun for the pagination count label, e.g. "classes". */
  itemNoun?: string;

  // ---- Expandable rows ----

  /** Whether a row can expand. Enables the expander column when set. */
  getRowCanExpand?: (row: T) => boolean;

  /** Renders a row's expanded content (full width, animated). */
  renderExpanded?: (row: T) => ReactNode;

  /** Controlled expanded ids. Pair with `onExpandedChange`. */
  expandedRowIds?: ReadonlySet<string>;

  /** Initial expanded ids for uncontrolled mode. */
  defaultExpandedRowIds?: ReadonlySet<string>;

  /** Emitted whenever the expanded set changes. */
  onExpandedChange?: (ids: Set<string>) => void;

  // ---- Presentation ----

  /** Sticky header while scrolling vertically. Defaults to `true`. */
  stickyHeader?: boolean;

  /** Max height for the scroll container, e.g. `"32rem"`. */
  maxBodyHeight?: number | string;

  /** Extra class on the outer wrapper. */
  className?: string;

  /** Per-row class hook (e.g. to dim cancelled rows). */
  rowClassName?: (row: T) => string;

  /** Accessible name for the table. */
  "aria-label"?: string;
}
