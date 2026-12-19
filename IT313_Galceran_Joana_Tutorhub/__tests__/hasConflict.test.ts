import { hasConflict } from "../src/utils/hasConflict";
import type { TutoringSession } from "../src/types/tutoring";

const dataStructures: TutoringSession = {
  id: 1,
  subject: "Data Structures",
  category: "Programming",
  description: "Linked lists, stacks, and queues.",
  tutor: "Ana Cruz, BSIT 4",
  day: "Mon",
  start_time: "15:00",
  end_time: "16:30",
  room: "ICT Building, Lab 2",
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: "#2563EB",
};

const calculus: TutoringSession = {
  id: 2,
  subject: "Calculus 1",
  category: "Math",
  description: "Limits and derivatives.",
  tutor: "Miguel Santos, BSCE 3",
  day: "Mon",
  start_time: "15:30",
  end_time: "17:00",
  room: "Science Hall, Room 201",
  lat: 8.4549,
  lng: 124.6325,
  seats: 8,
  color: "#7C3AED",
};

describe("hasConflict", () => {
  test("detects overlapping sessions on the same day", () => {
    expect(
      hasConflict(calculus, [dataStructures])
    ).toEqual(dataStructures);
  });

  test("returns null when there are no bookings", () => {
    expect(
      hasConflict(calculus, [])
    ).toBeNull();
  });

  test("returns null for sessions on different days", () => {
    const differentDay: TutoringSession = {
      ...calculus,
      day: "Tue",
    };

    expect(
      hasConflict(differentDay, [dataStructures])
    ).toBeNull();
  });

  test("returns null for non-overlapping schedules", () => {
    const laterSession: TutoringSession = {
      ...calculus,
      start_time: "18:00",
      end_time: "19:00",
    };

    expect(
      hasConflict(laterSession, [dataStructures])
    ).toBeNull();
  });

  test("allows a session starting exactly when another ends", () => {
    const adjacentSession: TutoringSession = {
      ...calculus,
      start_time: "16:30",
      end_time: "17:30",
    };

    expect(
      hasConflict(adjacentSession, [dataStructures])
    ).toBeNull();
  });

  test("allows a session ending exactly when another starts", () => {
    const earlierSession: TutoringSession = {
      ...calculus,
      start_time: "14:00",
      end_time: "15:00",
    };

    expect(
      hasConflict(earlierSession, [dataStructures])
    ).toBeNull();
  });

  test("does not conflict with the same session", () => {
    expect(
      hasConflict(dataStructures, [dataStructures])
    ).toBeNull();
  });

  test("returns the first conflicting session", () => {
    const anotherBooking: TutoringSession = {
      ...dataStructures,
      id: 3,
      subject: "Web Development",
    };

    expect(
      hasConflict(calculus, [
        dataStructures,
        anotherBooking,
      ])
    ).toEqual(dataStructures);
  });
});