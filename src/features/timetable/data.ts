import type {
  Attendee,
  BookingStatus,
  ClassStatus,
  PaymentType,
  StudioClass,
} from "./types";

// Seeded RNG — avoids Math.random so SSR and client markup match on hydration.
function makeRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
}

const CLASS_NAMES = [
  "Yoga Flow",
  "Spin Studio",
  "HIIT Blast",
  "Pilates Core",
  "Boxing Basics",
  "Barre Sculpt",
  "Power Lifting",
  "Zumba Party",
  "Meditation",
  "Mobility & Stretch",
  "CrossFit WOD",
  "Aqua Aerobics",
];

const INSTRUCTORS = [
  "John Doe",
  "Aisha Khan",
  "Marco Rossi",
  "Priya Nair",
  "Liam O'Brien",
  "Sofia Garcia",
  "Kenji Tanaka",
  "Emma Wilson",
];

const ROOMS = ["Studio A", "Studio B", "Studio C", "Mat Room", "The Box"];

const FIRST_NAMES = [
  "Olivia", "Noah", "Ava", "Ethan", "Mia", "Lucas", "Isla", "Leo",
  "Zoe", "Max", "Nora", "Kai", "Ruby", "Finn", "Elsa", "Omar",
];
const LAST_NAMES = [
  "Smith", "Chen", "Patel", "Kim", "Lopez", "Nguyen", "Brown", "Ali",
];

const PAYMENT_TYPES: PaymentType[] = ["One-time", "Package", "Membership"];
const BOOKING_STATUSES: BookingStatus[] = [
  "Booked",
  "Checked-in",
  "Cancelled",
  "No-show",
];

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function buildAttendees(rng: () => number, classId: string, count: number): Attendee[] {
  return Array.from({ length: count }).map((_, i) => ({
    id: `${classId}-a${i}`,
    name: `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`,
    paymentType: pick(rng, PAYMENT_TYPES),
    bookingStatus: pick(rng, BOOKING_STATUSES),
    bookedAt: new Date(2026, 6, 1 + (i % 5), 8 + (i % 8), (i * 7) % 60).toISOString(),
  }));
}

// Generate classes with attendees so one dataset drives both expansion modes.
export function generateClasses(count = 64, seed = 42): StudioClass[] {
  const rng = makeRng(seed);

  return Array.from({ length: count }).map((_, i) => {
    const capacity = 10 + Math.floor(rng() * 16); // 10–25
    const booked = Math.floor(rng() * (capacity + 3)); // may exceed => Full
    const startMinutes = 6 * 60 + Math.floor(rng() * 30) * 30; // 6:00–20:30

    let status: ClassStatus = "Scheduled";
    if (rng() < 0.12) status = "Cancelled";
    else if (booked >= capacity) status = "Full";

    const id = `cls-${String(i + 1).padStart(3, "0")}`;
    const clampedBooked = Math.min(booked, capacity);

    return {
      id,
      name: pick(rng, CLASS_NAMES),
      instructor: pick(rng, INSTRUCTORS),
      startMinutes,
      durationMinutes: pick(rng, [45, 50, 60, 75]),
      capacity,
      booked: status === "Cancelled" ? 0 : clampedBooked,
      status,
      room: pick(rng, ROOMS),
      attendees:
        status === "Cancelled"
          ? []
          : buildAttendees(rng, id, clampedBooked),
    };
  });
}

/** Format minutes-past-midnight as a 12h clock, e.g. 630 -> "10:30 AM". */
export function formatTime(minutes: number): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatTimeRange(startMinutes: number, durationMinutes: number): string {
  return `${formatTime(startMinutes)} – ${formatTime(startMinutes + durationMinutes)}`;
}
