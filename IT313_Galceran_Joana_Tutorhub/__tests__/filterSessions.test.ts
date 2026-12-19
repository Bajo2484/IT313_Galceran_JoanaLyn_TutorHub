import { filterSessions } from "../src/utils/filterSessions";
import type { TutoringSession } from "../src/types/tutoring";

const sessions: TutoringSession[] = [
  {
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
  },
  {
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
  },
];

describe("filterSessions", () => {
  test("returns all sessions when no filter is applied", () => {
    expect(
      filterSessions(sessions, "", "All")
    ).toHaveLength(2);
  });

  test("filters sessions by subject", () => {
    const result = filterSessions(
      sessions,
      "Calculus",
      "All"
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.subject).toBe("Calculus 1");
  });

  test("search is case insensitive", () => {
    const result = filterSessions(
      sessions,
      "CALCULUS",
      "All"
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe(2);
  });

  test("filters sessions by tutor", () => {
    const result = filterSessions(
      sessions,
      "Ana Cruz",
      "All"
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.subject).toBe("Data Structures");
  });

  test("filters sessions by category", () => {
    const result = filterSessions(
      sessions,
      "",
      "Math"
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.category).toBe("Math");
  });

  test("combines search and category filters", () => {
    const result = filterSessions(
      sessions,
      "Calculus",
      "Programming"
    );

    expect(result).toHaveLength(0);
  });

  test("returns an empty array when no session matches", () => {
    expect(
      filterSessions(sessions, "Unknown Subject", "All")
    ).toEqual([]);
  });

  test("ignores extra spaces in the search query", () => {
    const result = filterSessions(
      sessions,
      "  Calculus  ",
      "All"
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe(2);
  });
});