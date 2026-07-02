import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

import { Button } from "@/components/ui/Button";

/** Full-width message row (spans every column) for empty / error states. */
function StateRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-16">
        <div className="flex flex-col items-center justify-center gap-3 text-center">
          {children}
        </div>
      </td>
    </tr>
  );
}

export function EmptyState({
  colSpan,
  content,
}: {
  colSpan: number;
  content?: ReactNode;
}) {
  return (
    <StateRow colSpan={colSpan}>
      {content ?? (
        <>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
            <Inbox className="h-5 w-5 text-slate-400" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-700">No records found</p>
            <p className="text-sm text-slate-500">
              There is nothing to show here yet.
            </p>
          </div>
        </>
      )}
    </StateRow>
  );
}

export function ErrorState({
  colSpan,
  message,
  onRetry,
}: {
  colSpan: number;
  message?: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <StateRow colSpan={colSpan}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50">
        <AlertTriangle className="h-5 w-5 text-rose-500" aria-hidden />
      </span>
      <div>
        <p className="text-sm font-semibold text-slate-700">
          Something went wrong
        </p>
        <p className="text-sm text-slate-500">
          {message ?? "We couldn't load this data."}
        </p>
      </div>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </StateRow>
  );
}
