import type { ColumnAlign, ColumnDef, SortDirection } from "./types";

/** Tiny classnames joiner. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Default comparator: numbers, dates, booleans, locale/numeric strings; nils last. */
export function defaultCompare(a: unknown, b: unknown): number {
  const aNil = a === null || a === undefined;
  const bNil = b === null || b === undefined;
  if (aNil && bNil) return 0;
  if (aNil) return 1;
  if (bNil) return -1;

  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "boolean" && typeof b === "boolean") {
    return a === b ? 0 : a ? 1 : -1;
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/** Pure, stable sort by a column. Returns a new array; ignores invalid keys. */
export function sortRows<T>(
  rows: T[],
  columns: ColumnDef<T>[],
  columnId: string | null,
  direction: SortDirection,
): T[] {
  if (!columnId) return rows;
  const column = columns.find((c) => c.id === columnId);
  if (!column) return rows;

  const factor = direction === "asc" ? 1 : -1;

  // decorate-sort-undecorate keeps the sort stable across engines
  return rows
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      let cmp: number;
      if (column.sortFn) {
        cmp = column.sortFn(x.row, y.row);
      } else if (column.accessor) {
        cmp = defaultCompare(column.accessor(x.row), column.accessor(y.row));
      } else {
        cmp = 0;
      }
      return cmp !== 0 ? cmp * factor : x.index - y.index;
    })
    .map((entry) => entry.row);
}

/** Clamp a 1-based page into the valid range. */
export function clampPage(page: number, pageCount: number): number {
  if (pageCount <= 0) return 1;
  return Math.min(Math.max(1, page), pageCount);
}

export function alignToClass(align: ColumnAlign | undefined): string {
  switch (align) {
    case "center":
      return "text-center";
    case "right":
      return "text-right";
    default:
      return "text-left";
  }
}

/** Resolve a width into a CSS size (px number -> "Npx"). */
export function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}
