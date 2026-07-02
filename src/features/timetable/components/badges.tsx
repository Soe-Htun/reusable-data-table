import { Badge, type BadgeTone } from "@/components/ui";

import type { BookingStatus, ClassStatus } from "../types";

const CLASS_STATUS_TONE: Record<ClassStatus, BadgeTone> = {
  Scheduled: "info",
  Full: "warning",
  Cancelled: "danger",
};

const BOOKING_STATUS_TONE: Record<BookingStatus, BadgeTone> = {
  Booked: "info",
  "Checked-in": "success",
  Cancelled: "danger",
  "No-show": "neutral",
};

export function ClassStatusBadge({ status }: { status: ClassStatus }) {
  return <Badge tone={CLASS_STATUS_TONE[status]}>{status}</Badge>;
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge tone={BOOKING_STATUS_TONE[status]}>{status}</Badge>;
}
