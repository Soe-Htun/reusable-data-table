import { Skeleton } from "@/components/ui/Skeleton";

import type { ColumnDef } from "./types";
import { EXPANDER_WIDTH } from "./constants";
import { alignToClass, cx, toCssSize } from "./utils";

/** Skeleton rows mirroring the column layout so loading→loaded doesn't shift. */
export function SkeletonRows<T>({
  columns,
  rowCount,
  hasExpander,
}: {
  columns: ColumnDef<T>[];
  rowCount: number;
  hasExpander: boolean;
}) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-slate-100">
          {hasExpander ? (
            <td style={{ width: EXPANDER_WIDTH }} className="px-3 py-3.5">
              <Skeleton className="h-4 w-4 rounded" />
            </td>
          ) : null}
          {columns.map((col) => (
            <td
              key={col.id}
              className={cx("px-4 py-3.5", alignToClass(col.align))}
              style={{ width: toCssSize(col.width) }}
            >
              {/* vary widths so it reads as content, not bars */}
              <Skeleton
                className="h-4"
                style={{ width: `${55 + ((rowIndex + col.id.length) % 4) * 10}%` }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
