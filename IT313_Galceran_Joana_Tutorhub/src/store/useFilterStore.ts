import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const categories = [
  "All",
  "Favorites",
  "Programming",
  "Math",
  "Science",
  "Languages",
  "Business",
] as const;

export type CategoryFilter = (typeof categories)[number];

interface FilterState {
  search: string;
  category: CategoryFilter;
  setSearch: (search: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clearFilters: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      search: "",
      category: "All",

      setSearch: (search) => set({ search }),

      setCategory: (category) => set({ category }),

      clearFilters: () =>
        set({
          search: "",
          category: "All",
        }),
    }),
    {
      name: "tutorhub:filters:v1",
      version: 1,

      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        search: state.search,
        category: state.category,
      }),
    }
  )
);