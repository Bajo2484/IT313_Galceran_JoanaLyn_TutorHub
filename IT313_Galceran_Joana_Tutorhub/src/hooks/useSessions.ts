
import { useQuery } from "@tanstack/react-query";
import { getSessions } from "../services/sessionsApi";

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: getSessions,
  });
}
