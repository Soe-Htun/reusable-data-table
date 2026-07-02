import { Badge } from "@/components/ui";

import type { Attendee } from "../types";
import { BookingStatusBadge } from "./badges";

// Expanded-row content: a class's attendees. Shared by both expansion modes.
export function AttendeeList({ attendees }: { attendees: Attendee[] }) {
  if (attendees.length === 0) {
    return (
      <p className="px-1 py-2 text-sm text-slate-500">
        No attendees booked for this class yet.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2 text-left">Customer</th>
            <th className="px-4 py-2 text-left">Payment</th>
            <th className="px-4 py-2 text-left">Booking status</th>
          </tr>
        </thead>
        <tbody>
          {attendees.map((a) => (
            <tr key={a.id} className="border-t border-slate-100">
              <td className="px-4 py-2 font-medium text-slate-700">{a.name}</td>
              <td className="px-4 py-2">
                <Badge tone="neutral">{a.paymentType}</Badge>
              </td>
              <td className="px-4 py-2">
                <BookingStatusBadge status={a.bookingStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
