import { PageShell } from "@/components/layout/PageShell";
import { TimetableView } from "@/features/timetable/components/TimetableView";

export default function TimetablePage() {
  return (
    <PageShell active="timetable">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Class timetable
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage today&apos;s classes. Click a row to see its attendees. The Class
          column stays pinned while you scroll sideways.
        </p>
      </div>

      <TimetableView />
    </PageShell>
  );
}
