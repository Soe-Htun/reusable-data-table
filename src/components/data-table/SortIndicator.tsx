import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";

import type { SortDirection } from "./types";

/** Caret for sortable headers; neutral two-way chevron when not the active sort. */
export function SortIndicator({
  active,
  direction,
}: {
  active: boolean;
  direction: SortDirection;
}) {
  if (!active) {
    return (
      <ChevronsUpDown
        className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-slate-500"
        aria-hidden
      />
    );
  }
  const Icon = direction === "asc" ? ChevronUp : ChevronDown;
  return <Icon className="h-3.5 w-3.5 text-brand-accent" aria-hidden />;
}
