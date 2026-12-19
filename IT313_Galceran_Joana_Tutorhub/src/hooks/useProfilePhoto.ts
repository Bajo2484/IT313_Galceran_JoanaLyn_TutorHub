import { useEffect } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getProfilePhotoPath,
  getProfilePhotoUrl,
  uploadProfilePhoto,
} from "../services/profileApi";

import { useProfileStore } from "../store/useProfileStore";

export function useProfilePhoto(
  userId: string | undefined
) {
  const cachedPath = useProfileStore((state) =>
    userId ? state.photoPaths[userId] : undefined
  );

  const setPhotoPath = useProfileStore(
    (state) => state.setPhotoPath
  );

  const pathQuery = useQuery({
    queryKey: ["profilePhotoPath", userId],
    queryFn: () => getProfilePhotoPath(userId!),
    enabled: !!userId,
  });

  useEffect(() => {
    if (userId && pathQuery.data !== undefined) {
      setPhotoPath(userId, pathQuery.data);
    }
  }, [userId, pathQuery.data, setPhotoPath]);

  const path =
    pathQuery.data === undefined
      ? cachedPath
      : pathQuery.data;

  const urlQuery = useQuery({
    queryKey: ["profilePhotoUrl", userId, path],
    queryFn: () => getProfilePhotoUrl(path!),
    enabled: !!userId && !!path,
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 50,
  });

  return {
    image: urlQuery.data ?? null,
    isLoading: pathQuery.isLoading || urlQuery.isLoading,
    isError: pathQuery.isError || urlQuery.isError,
  };
}

export function useUploadProfilePhoto(
  userId: string | undefined
) {
  const queryClient = useQueryClient();

  const setPhotoPath = useProfileStore(
    (state) => state.setPhotoPath
  );

  return useMutation({
    mutationFn: (base64: string) => {
      if (!userId) {
        throw new Error("Please log in first.");
      }

      return uploadProfilePhoto(userId, base64);
    },

    onSuccess: async (path) => {
      if (!userId) return;

      setPhotoPath(userId, path);

      queryClient.setQueryData(
        ["profilePhotoPath", userId],
        path
      );

      await queryClient.invalidateQueries({
        queryKey: ["profilePhotoUrl", userId],
      });
    },
  });
}