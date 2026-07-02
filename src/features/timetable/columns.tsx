import type { ColumnDef } from "@/components/data-table";

import { ClassStatusBadge } from "./components/badges";
import { formatTimeRange } from "./data";
import type { StudioClass } from "./types";

// Declarative columns for the timetable — the generic DataTable renders these.
export const classColumns: ColumnDef<StudioClass>[] = [
  {
    id: "name",
    header: "Class",
    accessor: (c) => c.name,
    sortable: true,
    pinned: "left", // pin the Class column to the left
    width: 220,
    cell: (c) => (
      <div className="flex flex-col">
        <span className="font-semibold text-slate-800">{c.name}</span>
        <span className="text-xs text-slate-400">{c.room}</span>
      </div>
    ),
  },
  {
    id: "instructor",
    header: "Instructor",
    accessor: (c) => c.instructor,
    sortable: true,
    width: 180,
  },
  {
    id: "time",
    header: "Time",
    // Sort by real start time, not the formatted string.
    accessor: (c) => c.startMinutes,
    sortable: true,
    width: 200,
    cell: (c) => (
      <span className="tabular-nums text-slate-600">
        {formatTimeRange(c.startMinutes, c.durationMinutes)}
      </span>
    ),
  },
  {
    id: "attendance",
    header: "Attendance",
    // Sort by fill ratio so "nearly full" classes group together.
    accessor: (c) => c.booked / Math.max(1, c.capacity),
    sortable: true,
    width: 160,
    cell: (c) => {
      const ratio = c.capacity ? c.booked / c.capacity : 0;
      return (
        <div className="flex items-center gap-2">
          <span className="tabular-nums font-medium text-slate-700">
            {c.booked} / {c.capacity}
          </span>
          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
            <span
              className="block h-full rounded-full bg-brand-accent"
              style={{ width: `${Math.min(100, ratio * 100)}%` }}
            />
          </span>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    accessor: (c) => c.status,
    sortable: true,
    width: 140,
    cell: (c) => <ClassStatusBadge status={c.status} />,
  },
];
