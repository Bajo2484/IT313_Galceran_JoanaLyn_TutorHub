import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { createBooking } from "../services/bookingsApi";

interface CreateBookingInput {
  userId: string;
  sessionId: number;
  studentId: string;
  topic: string;
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      sessionId,
      studentId,
      topic,
    }: CreateBookingInput) =>
      createBooking(
        userId,
        sessionId,
        studentId,
        topic
      ),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: [
          "myBookings",
          variables.userId,
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: ["sessions"],
      });
    },
  });
}