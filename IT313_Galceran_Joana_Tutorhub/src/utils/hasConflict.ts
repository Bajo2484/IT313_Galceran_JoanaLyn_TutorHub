import type { TutoringSession } from "../types/tutoring";

export function hasConflict(
  candidate: TutoringSession,
  bookedSessions: TutoringSession[]
): TutoringSession | null {
  return (
    bookedSessions.find(
      (booked) =>
        booked.id !== candidate.id &&
        booked.day === candidate.day &&
        candidate.start_time < booked.end_time &&
        candidate.end_time > booked.start_time
    ) ?? null
  );
}