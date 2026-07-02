"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

import type { ColumnDef, DataTableProps } from "./types";
import { useDataTable } from "./hooks/useDataTable";
import { computeStickyLayout } from "./sticky";
import { EXPANDER_WIDTH } from "./constants";
import { alignToClass, cx, toCssSize } from "./utils";
import { SortIndicator } from "./SortIndicator";
import { SkeletonRows } from "./SkeletonRows";
import { EmptyState, ErrorState } from "./TableStates";
import { ExpandedRow } from "./ExpandedRow";
import { Pagination } from "./Pagination";

// From-scratch, fully-typed table. Generic over T, driven by columns.
// Client/server sort + pagination, inline + on-demand expansion, pinned column, states.
export function DataTable<T>(props: DataTableProps<T>) {
  const {
    columns,
    loading = false,
    error,
    onRetry,
    emptyState,
    skeletonRowCount,
    stickyHeader = true,
    maxBodyHeight,
    className,
    rowClassName,
    getRowCanExpand,
    renderExpanded,
    itemNoun,
  } = props;

  const model = useDataTable(props);

  const hasExpander = Boolean(getRowCanExpand && renderExpanded);
  const columnCount = columns.length + (hasExpander ? 1 : 0);
  const sticky = computeStickyLayout(columns, hasExpander);

  // reveal the pinned-column shadow only when content is scrolled beneath it
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const showBody = !loading && !error;
  const isEmpty = showBody && model.visibleRows.length === 0;

  const stickyCellBg = "bg-white";
  const shadowClass = scrolled
    ? "after:absolute after:top-0 after:right-0 after:h-full after:w-3 after:translate-x-full after:bg-gradient-to-r after:from-slate-900/10 after:to-transparent after:content-['']"
    : "";

  return (
    <div
      className={cx(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
        className,
      )}
    >
      <div
        ref={scrollRef}
        className="relative overflow-auto"
        style={{ maxHeight: toCssSize(maxBodyHeight) }}
        onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}
      >
        <table
          className="w-full border-collapse text-sm"
          style={{ minWidth: "max-content" }}
          aria-label={props["aria-label"]}
          aria-busy={loading}
        >
          <thead
            className={cx(
              "bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500",
              stickyHeader && "sticky top-0 z-10",
            )}
          >
            <tr className="border-b border-slate-200">
              {hasExpander ? (
                <th
                  scope="col"
                  style={{ width: EXPANDER_WIDTH, ...(sticky.expander?.style ?? {}) }}
                  className={cx(
                    "px-3 py-3",
                    sticky.expander && stickyCellBg,
                    sticky.expander?.isLastPinned && shadowClass,
                    sticky.expander && "relative",
                  )}
                >
                  <span className="sr-only">Expand row</span>
                </th>
              ) : null}

              {columns.map((col) => {
                const isActive = model.sort?.columnId === col.id;
                const stickyInfo = sticky.byColumnId[col.id];
                const canSort = Boolean(col.sortable && (col.accessor || col.sortFn));

                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={
                      isActive
                        ? model.sort?.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : canSort
                          ? "none"
                          : undefined
                    }
                    style={{
                      width: toCssSize(col.width),
                      minWidth: toCssSize(col.minWidth),
                      ...(stickyInfo?.style ?? {}),
                    }}
                    className={cx(
                      "px-4 py-3",
                      alignToClass(col.align),
                      stickyInfo && stickyCellBg,
                      stickyInfo && "relative",
                      stickyInfo?.isLastPinned && shadowClass,
                    )}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => model.toggleSort(col.id)}
                        className={cx(
                          "group inline-flex items-center gap-1.5 rounded font-semibold uppercase tracking-wide",
                          "transition-colors hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft",
                          col.align === "right" && "flex-row-reverse",
                        )}
                      >
                        <span>{col.header}</span>
                        <SortIndicator
                          active={isActive}
                          direction={model.sort?.direction ?? "asc"}
                        />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* keyed by sort so the body replays a subtle fade on sort change */}
          <tbody
            key={`${model.sort?.columnId ?? ""}:${model.sort?.direction ?? ""}`}
            className={showBody ? "animate-sort-fade" : undefined}
          >
            {loading ? (
              <SkeletonRows
                columns={columns}
                hasExpander={hasExpander}
                rowCount={skeletonRowCount ?? model.pagination.pageSize}
              />
            ) : error ? (
              <ErrorState colSpan={columnCount} message={error} onRetry={onRetry} />
            ) : isEmpty ? (
              <EmptyState colSpan={columnCount} content={emptyState} />
            ) : (
              model.visibleRows.map((row, rowIndex) => {
                const rowId = model.getRowId(row);
                const canExpand = hasExpander && getRowCanExpand!(row);
                const expanded = model.expandedRowIds.has(rowId);

                return (
                  <FragmentRow
                    key={rowId}
                    row={row}
                    rowId={rowId}
                    rowIndex={rowIndex}
                    columns={columns}
                    sticky={sticky}
                    stickyCellBg={stickyCellBg}
                    shadowClass={shadowClass}
                    hasExpander={hasExpander}
                    canExpand={canExpand}
                    expanded={expanded}
                    onToggleExpand={() => model.toggleExpanded(rowId)}
                    columnCount={columnCount}
                    rowClassName={rowClassName}
                    renderExpanded={renderExpanded}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {model.enablePagination && !error ? (
        <Pagination
          page={model.pagination.page}
          totalPages={model.pageCount}
          onPageChange={model.setPage}
          onPageSizeChange={model.setPageSize}
          pageSize={model.pagination.pageSize}
          totalItems={model.totalItems}
          pageSizeOptions={model.pageSizeOptions}
          itemNoun={itemNoun}
        />
      ) : null}
    </div>
  );
}

/** One data row plus its optional expansion row; keeps keyboard handling local. */
function FragmentRow<T>({
  row,
  rowId,
  rowIndex,
  columns,
  sticky,
  stickyCellBg,
  shadowClass,
  hasExpander,
  canExpand,
  expanded,
  onToggleExpand,
  columnCount,
  rowClassName,
  renderExpanded,
}: {
  row: T;
  rowId: string;
  rowIndex: number;
  columns: ColumnDef<T>[];
  sticky: ReturnType<typeof computeStickyLayout<T>>;
  stickyCellBg: string;
  shadowClass: string;
  hasExpander: boolean;
  canExpand: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  columnCount: number;
  rowClassName?: (row: T) => string;
  renderExpanded?: (row: T) => ReactNode;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (!canExpand) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggleExpand();
    }
  };

  return (
    <>
      <tr
        className={cx(
          "group border-b border-slate-100 transition-colors hover:bg-slate-50/70",
          canExpand && "cursor-pointer",
          expanded && "bg-slate-50/70",
          rowClassName?.(row),
        )}
        onClick={canExpand ? onToggleExpand : undefined}
        onKeyDown={onKeyDown}
        tabIndex={canExpand ? 0 : undefined}
        aria-expanded={hasExpander ? (canExpand ? expanded : undefined) : undefined}
      >
        {hasExpander ? (
          <td
            style={sticky.expander?.style}
            className={cx(
              "px-3 py-3.5 align-middle",
              sticky.expander && stickyCellBg,
              sticky.expander && "relative group-hover:bg-slate-50/70",
              sticky.expander?.isLastPinned && shadowClass,
            )}
          >
            {canExpand ? (
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition group-hover:text-slate-600"
                aria-hidden
              >
                <ChevronRight
                  className={cx(
                    "h-4 w-4 transition-transform duration-200",
                    expanded && "rotate-90",
                  )}
                />
              </span>
            ) : null}
          </td>
        ) : null}

        {columns.map((col) => {
          const stickyInfo = sticky.byColumnId[col.id];
          const content = col.cell
            ? col.cell(row, rowIndex)
            : col.accessor
              ? String(col.accessor(row) ?? "")
              : null;

          return (
            <td
              key={col.id}
              style={{
                width: toCssSize(col.width),
                minWidth: toCssSize(col.minWidth),
                ...(stickyInfo?.style ?? {}),
              }}
              className={cx(
                "px-4 py-3.5 align-middle text-slate-700",
                alignToClass(col.align),
                stickyInfo && stickyCellBg,
                stickyInfo && "relative group-hover:bg-slate-50/70",
                stickyInfo?.isLastPinned && shadowClass,
              )}
            >
              {content}
            </td>
          );
        })}
      </tr>

      {canExpand && renderExpanded ? (
        <ExpandedRow open={expanded} colSpan={columnCount}>
          {renderExpanded(row)}
        </ExpandedRow>
      ) : null}
    </>
  );
}
