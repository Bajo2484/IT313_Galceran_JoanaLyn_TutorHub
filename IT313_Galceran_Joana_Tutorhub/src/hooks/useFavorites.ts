import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../services/favoritesApi";

export function useFavorites(userId: string | undefined) {
  return useQuery({
    queryKey: ["favorites", userId],
    queryFn: getFavorites,
    enabled: !!userId,
  });
}

export function useToggleFavorite(
  userId: string | undefined
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      sessionId,
      isFavorite,
    }: {
      sessionId: number;
      isFavorite: boolean;
    }) => {
      if (!userId) {
        throw new Error("Please log in first.");
      }

      if (isFavorite) {
        await removeFavorite(sessionId);
      } else {
        await addFavorite(sessionId);
      }
    },

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["favorites", userId],
      });
    },
  });
}