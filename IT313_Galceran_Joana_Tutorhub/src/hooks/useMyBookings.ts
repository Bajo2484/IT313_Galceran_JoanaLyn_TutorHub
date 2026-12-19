import { useQuery } from "@tanstack/react-query";
import { getMyBookings } from "../services/bookingsApi";

export function useMyBookings(userId: string | undefined) {
  return useQuery({
    queryKey: ["myBookings", userId],
    queryFn: getMyBookings,
    enabled: !!userId,
  });
}