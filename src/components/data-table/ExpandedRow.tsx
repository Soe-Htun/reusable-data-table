import { useEffect, useRef, useState, type ReactNode } from "react";

// Full-width expansion row; smooth both-way transition via CSS grid 0fr↔1fr (no DOM measuring).
// Content lazy-mounts on first open, then stays mounted so collapse animates. Honors reduced-motion.
export function ExpandedRow({
  open,
  colSpan,
  children,
}: {
  open: boolean;
  colSpan: number;
  children: ReactNode;
}) {
  const [hasOpened, setHasOpened] = useState(open);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setHasOpened(true);
  }, [open]);

  return (
    <tr className="bg-slate-50/60">
      <td colSpan={colSpan} className="border-0 p-0">
        <div
          className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
          style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
          aria-hidden={!open}
        >
          <div className="overflow-hidden">
            <div
              ref={contentRef}
              className="border-b border-slate-200 px-4 py-4"
            >
              {hasOpened ? children : null}
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}
