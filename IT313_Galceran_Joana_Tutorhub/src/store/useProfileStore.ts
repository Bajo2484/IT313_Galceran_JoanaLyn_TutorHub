import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface ProfileState {
  photoPaths: Record<string, string>;

  setPhotoPath: (
    userId: string,
    path: string | null
  ) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoPaths: {},

      setPhotoPath: (userId, path) =>
        set((state) => {
          const photoPaths = { ...state.photoPaths };

          if (path) {
            photoPaths[userId] = path;
          } else {
            delete photoPaths[userId];
          }

          return { photoPaths };
        }),
    }),
    {
      name: "tutorhub:profile:v1",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);