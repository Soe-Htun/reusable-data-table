import type { CSSProperties } from "react";

import { cx } from "@/components/data-table/utils";

// A single shimmering placeholder block.
export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      style={style}
      className={cx(
        "relative block overflow-hidden rounded-md bg-slate-200/80",
        "after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer",
        "after:bg-gradient-to-r after:from-transparent after:via-white/60 after:to-transparent",
        className,
      )}
    />
  );
}
