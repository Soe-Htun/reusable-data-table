export type ClassStatus = "Scheduled" | "Full" | "Cancelled";

export type PaymentType = "One-time" | "Package" | "Membership";

export type BookingStatus = "Booked" | "Checked-in" | "Cancelled" | "No-show";

/** A single attendee (child row) of a class. */
export interface Attendee {
  id: string;
  name: string;
  paymentType: PaymentType;
  bookingStatus: BookingStatus;
  /** ISO timestamp of when they booked. */
  bookedAt: string;
}

/** A studio class (parent row). */
export interface StudioClass {
  id: string;
  name: string;
  instructor: string;
  /** Minutes past midnight for the start — used for correct time sorting. */
  startMinutes: number;
  durationMinutes: number;
  capacity: number;
  booked: number;
  status: ClassStatus;
  room: string;
  /** Inline attendees; omitted in on-demand mode (fetched lazily by id). */
  attendees?: Attendee[];
}
