import type { TutoringSession } from "../types/tutoring";

export function filterSessions(
  sessions: TutoringSession[],
  query: string,
  category: string
): TutoringSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesSearch =
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery);

    const matchesCategory =
      category === "All" ||
      session.category === category;

    return matchesSearch && matchesCategory;
  });
}