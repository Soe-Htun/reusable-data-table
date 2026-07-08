import { http, HttpError } from "@/lib/http";
import { formatTimeRange, generateClasses } from "@/features/timetable/data";
import type { Attendee, StudioClass } from "@/features/timetable/types";

import { delay, latency, toDataUrl } from "./mock";

// In-memory "database". 250 rows so client-side sort/pagination is exercised
// while the encoded page payloads stay small.
const DB: StudioClass[] = generateClasses(250);

/** Attempt counter per class so an on-demand child fetch can fail then recover. */
const attendeeAttempts = new Map<string, number>();

export interface Sort {
  columnId: string;
  direction: "asc" | "desc";
}

export interface ListParams {
  page: number; // 1-based
  pageSize: number;
  sort?: Sort | null;
  search?: string;
  /** Force a failure to demo the error state. */
  shouldFail?: boolean;
}

export interface ListResult<T> {
  rows: T[];
  total: number;
}

const SORT_ACCESSORS: Record<string, (c: StudioClass) => string | number> = {
  name: (c) => c.name,
  instructor: (c) => c.instructor,
  time: (c) => c.startMinutes,
  attendance: (c) => c.booked / Math.max(1, c.capacity),
  status: (c) => c.status,
  room: (c) => c.room,
};

function matchesSearch(row: StudioClass, search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return true;

  return [
    row.name,
    row.instructor,
    row.room,
    row.status,
    formatTimeRange(row.startMinutes, row.durationMinutes),
  ]
    .join(" ")
    .toLowerCase()
    .includes(query);
}

/** GET /classes — server-side sort + pagination; returns the page + total. */
export async function fetchClasses(params: ListParams): Promise<ListResult<StudioClass>> {
  await delay(latency());
  if (params.shouldFail) {
    throw new HttpError("Failed to load classes (simulated 500).", 500, "/classes");
  }

  let rows = [...DB];
  if (params.search) {
    rows = rows.filter((row) => matchesSearch(row, params.search ?? ""));
  }
  if (params.sort) {
    const accessor = SORT_ACCESSORS[params.sort.columnId];
    if (accessor) {
      const factor = params.sort.direction === "asc" ? 1 : -1;
      rows.sort((a, b) => {
        const av = accessor(a);
        const bv = accessor(b);
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
        return cmp * factor;
      });
    }
  }

  const total = rows.length;
  const start = (params.page - 1) * params.pageSize;
  const page = rows.slice(start, start + params.pageSize);

  // round-trip the page through the shared http client (like a real endpoint)
  const url = toDataUrl({ items: page, totalRecords: total });
  const res = await http.get<{ items: StudioClass[]; totalRecords: number }>(url);
  return { rows: res.items, total: res.totalRecords };
}

/** GET /classes/all — the full dataset for client-side mode. */
export async function fetchAllClasses(shouldFail = false): Promise<StudioClass[]> {
  await delay(latency());
  if (shouldFail) {
    throw new HttpError("Failed to load timetable (simulated).", 500, "/classes/all");
  }
  const url = toDataUrl({ items: DB });
  const res = await http.get<{ items: StudioClass[] }>(url);
  return res.items;
}

/** GET /classes/:id/attendees — on-demand children; ids ending in 7 fail once. */
export async function fetchAttendees(classId: string): Promise<Attendee[]> {
  await delay(latency(600, 1400));

  const cls = DB.find((c) => c.id === classId);
  if (!cls) throw new HttpError(`Class ${classId} not found.`, 404, `/classes/${classId}`);

  const attempts = (attendeeAttempts.get(classId) ?? 0) + 1;
  attendeeAttempts.set(classId, attempts);
  if (/7$/.test(classId) && attempts === 1) {
    throw new HttpError("Could not load attendees. Please retry.", 500, `/classes/${classId}/attendees`);
  }

  const url = toDataUrl({ items: cls.attendees ?? [] });
  const res = await http.get<{ items:   [] }>(url);
  return res.items;
}
