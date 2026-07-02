"use client";

import { useEffect } from "react";

import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";

import { AttendeeList } from "@/features/timetable/components/AttendeeList";
import type { Attendee } from "@/features/timetable/types";

type Entry = {
  status: "idle" | "loading" | "success" | "error";
  data?: Attendee[];
  error?: unknown;
};

// On-demand expanded content: mounts on open, fetches, renders its own states.
export function OnDemandAttendees({
  classId,
  entry,
  onLoad,
  onRetry,
}: {
  classId: string;
  entry: Entry;
  onLoad: (id: string) => void;
  onRetry: (id: string) => void;
}) {
  useEffect(() => {
    onLoad(classId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  if (entry.status === "loading" || entry.status === "idle") {
    return (
      <div className="flex items-center gap-2 px-1 py-6 text-sm text-slate-500">
        <Spinner className="h-4 w-4" />
        Loading attendees…
      </div>
    );
  }

  if (entry.status === "error") {
    return (
      <div className="flex flex-col items-start gap-2 px-1 py-4">
        <p className="text-sm text-rose-600">
          {entry.error instanceof Error
            ? entry.error.message
            : "Failed to load attendees."}
        </p>
        <Button variant="secondary" onClick={() => onRetry(classId)}>
          Retry
        </Button>
      </div>
    );
  }

  return <AttendeeList attendees={entry.data ?? []} />;
}
