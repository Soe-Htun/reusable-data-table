import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Total rows across all pages (drives the "Showing x–y of z" label). */
  totalItems: number;
  pageSize: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /** Plural noun for the count label, e.g. "classes", "employees". */
  itemNoun?: string;
}

/** Controlled pagination bar — works for both client-side and server-side. */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  itemNoun = "results",
}: PaginationProps) {
  const canGoBack = page > 1;
  const canGoForward = page < totalPages;
  const start = totalItems ? (page - 1) * pageSize + 1 : 0;
  const end = totalItems ? Math.min(page * pageSize, totalItems) : 0;

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {totalItems === 0 ? 0 : start === end ? end : `${start}-${end}`}
        </span>{" "}
        of <span className="font-semibold text-slate-700">{totalItems}</span>{" "}
        {itemNoun}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Rows / page
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange?.(Number(event.target.value))}
            className="rounded-lg border border-slate-200 px-2 py-1 text-sm text-slate-700 focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-soft"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => canGoBack && onPageChange(page - 1)}
            disabled={!canGoBack}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </button>
          <span className="px-2 text-sm font-semibold text-slate-700" aria-live="polite">
            {page} / {totalPages || 1}
          </span>
          <button
            type="button"
            onClick={() => canGoForward && onPageChange(page + 1)}
            disabled={!canGoForward}
            aria-label="Next page"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
