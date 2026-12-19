import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelBooking } from "../services/bookingsApi";

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["myBookings"],
      });
    },
  });
}