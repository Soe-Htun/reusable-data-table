"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { DataTable } from "@/components/data-table";
import { SearchField } from "@/components/ui";
import { fetchAllClasses } from "@/services/classes.service";

import { classColumns } from "../columns";
import type { StudioClass } from "../types";
import { AttendeeList } from "./AttendeeList";

type Status = "loading" | "error" | "ready";

// Real usage: client-side sort/pagination + inline expansion (attendees ship with the data).
export function TimetableView() {
  const [classes, setClasses] = useState<StudioClass[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await fetchAllClasses();
      setClasses(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  const filteredClasses = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return classes;

    return classes.filter((row) =>
      [row.name, row.instructor, row.room, row.status].join(" ").toLowerCase().includes(query),
    );
  }, [classes, search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <SearchField
          label="Search timetable"
          value={search}
          onChange={setSearch}
          placeholder="Search classes, instructors, rooms, status"
          className="w-full max-w-md"
        />
      </div>

      <DataTable<StudioClass>
        aria-label="Class timetable"
        data={filteredClasses}
        columns={classColumns}
        getRowId={(c) => c.id}
        loading={status === "loading"}
        error={status === "error" ? "We couldn't load the timetable." : undefined}
        onRetry={load}
        itemNoun="classes"
        defaultSort={{ columnId: "time", direction: "asc" }}
        defaultPagination={{ page: 1, pageSize: 10 }}
        maxBodyHeight="32rem"
        rowClassName={(c) => (c.status === "Cancelled" ? "opacity-60" : "")}
        getRowCanExpand={() => true}
        renderExpanded={(c) => (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Attendees · {c.name}
            </p>
            <AttendeeList attendees={c.attendees ?? []} />
          </div>
        )}
      />
    </div>
  );
}
