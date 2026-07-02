import type { CSSProperties } from "react";

import type { ColumnDef } from "./types";
import { DEFAULT_PINNED_WIDTH, EXPANDER_WIDTH } from "./constants";

interface StickyInfo {
  /** `position: sticky` + computed `left` offset. */
  style: CSSProperties;
  /** The last pinned column — where the scroll shadow renders. */
  isLastPinned: boolean;
}

// Precomputes each pinned column's sticky `left` = cumulative width before it (expander included).
export function computeStickyLayout<T>(
  columns: ColumnDef<T>[],
  hasExpander: boolean,
): { byColumnId: Record<string, StickyInfo>; expander?: StickyInfo } {
  const pinnedColumns = columns.filter((c) => c.pinned === "left");
  const hasPinned = pinnedColumns.length > 0;

  const byColumnId: Record<string, StickyInfo> = {};

  // the expander pins only when a data column is pinned too
  const expanderPinned = hasExpander && hasPinned;
  let offset = expanderPinned ? EXPANDER_WIDTH : 0;

  pinnedColumns.forEach((col, index) => {
    const width = typeof col.width === "number" ? col.width : DEFAULT_PINNED_WIDTH;
    byColumnId[col.id] = {
      style: { position: "sticky", left: offset, zIndex: 2 },
      isLastPinned: index === pinnedColumns.length - 1,
    };
    offset += width;
  });

  const expander: StickyInfo | undefined = expanderPinned
    ? {
        style: { position: "sticky", left: 0, zIndex: 2 },
        isLastPinned: pinnedColumns.length === 0,
      }
    : undefined;

  return { byColumnId, expander };
}
