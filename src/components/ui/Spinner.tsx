import { Loader2 } from "lucide-react";

import { cx } from "@/components/data-table/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      className={cx("animate-spin text-brand-accent", className)}
      aria-hidden
    />
  );
}
