import { useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import SessionCard from "../components/SessionCard";
import { useSessions } from "../hooks/useSessions";
import { useMyBookings } from "../hooks/useMyBookings";
import { useAuth } from "../context/AuthContext";

import { hasConflict } from "../utils/hasConflict";
import { filterSessions } from "../utils/filterSessions";

import {
  categories,
  useFilterStore,
} from "../store/useFilterStore";

import {
  useFavorites,
  useToggleFavorite,
} from "../hooks/useFavorites";

import type { RootStackParamList } from "../RootNavigator";

type NavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

export default function SessionsScreen() {
  const search = useFilterStore(
    (state) => state.search
  );

  const category = useFilterStore(
    (state) => state.category
  );

  const setSearch = useFilterStore(
    (state) => state.setSearch
  );

  const setCategory = useFilterStore(
    (state) => state.setCategory
  );

  const clearFilters = useFilterStore(
    (state) => state.clearFilters
  );

  const navigation = useNavigation<NavigationProp>();
  const { session } = useAuth();

  const userId = session?.user.id;

  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useSessions();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    refetch: refetchBookings,
    isRefetching: bookingsRefetching,
  } = useMyBookings(userId);

  const {
    data: favorites = [],
    isLoading: favoritesLoading,
    isError: favoritesError,
    refetch: refetchFavorites,
    isRefetching: favoritesRefetching,
  } = useFavorites(userId);

  const favoriteMutation = useToggleFavorite(userId);

  const bookedIds = useMemo(
    () => new Set(bookings.map((item) => item.session_id)),
    [bookings]
  );

  const favoriteIds = useMemo(
    () => new Set(favorites),
    [favorites]
  );

  const bookedSessions = useMemo(
    () =>
      sessions.filter((item) =>
        bookedIds.has(item.id)
      ),
    [sessions, bookedIds]
  );

  const conflictIds = useMemo(() => {
    return new Set(
      sessions
        .filter(
          (item) =>
            hasConflict(item, bookedSessions) !== null
        )
        .map((item) => item.id)
    );
  }, [sessions, bookedSessions]);

  const filteredSessions = useMemo(() => {
    if (category === "Favorites") {
      const favoriteSessions = sessions.filter(
        (item) => favoriteIds.has(item.id)
      );

      return filterSessions(
        favoriteSessions,
        search,
        "All"
      );
    }

    return filterSessions(
      sessions,
      search,
      category
    );
  }, [sessions, search, category, favoriteIds]);

  async function handleRefresh() {
    await Promise.all([
      refetch(),
      refetchBookings(),
      refetchFavorites(),
    ]);
  }

  function handleClear() {
    clearFilters();
  }

  function handleToggleFavorite(sessionId: number) {
    if (favoriteMutation.isPending) {
      return;
    }

    favoriteMutation.mutate(
      {
        sessionId,
        isFavorite: favoriteIds.has(sessionId),
      },
      {
        onError: () => {
          Alert.alert(
            "Favorites Error",
            "Unable to update your favorites. Please try again."
          );
        },
      }
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder="Search subject or tutor..."
          placeholderTextColor="#999999"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {(search !== "" || category !== "All") && (
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearText}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContainer}
      >
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.chip,
              category === item && styles.activeChip,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                category === item &&
                  styles.activeChipText,
              ]}
            >
              {item === "Favorites"
                ? "♥ Favorites"
                : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isLoading ||
      bookingsLoading ||
      favoritesLoading ? (
        <ActivityIndicator
        testID="sessions-loading"
          size="large"
          color="#f30a6b"
          style={styles.loader}
        />


      ) : isError ||
        bookingsError ||
        favoritesError ? (
        <View style={styles.messageContainer}>
          <Text style={styles.error}>
            Failed to load your tutoring sessions.
          </Text>

          <Text style={styles.empty}>
            Check your internet connection and try again.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={handleRefresh}
          >
            <Text style={styles.buttonText}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredSessions}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <Text style={styles.sessionCount}>
              {filteredSessions.length}{" "}
              {filteredSessions.length === 1
                ? "session"
                : "sessions"}{" "}
              {category === "Favorites"
                ? "in favorites"
                : "available"}
            </Text>
          }
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              booked={bookedIds.has(item.id)}
              conflict={conflictIds.has(item.id)}
              favorite={favoriteIds.has(item.id)}
              favoritePending={
                favoriteMutation.isPending &&
                favoriteMutation.variables?.sessionId ===
                  item.id
              }
              onToggleFavorite={() =>
                handleToggleFavorite(item.id)
              }
              onPress={() =>
                navigation.navigate("SessionDetails", {
                  sessionId: item.id,
                })
              }
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={
                isRefetching ||
                bookingsRefetching ||
                favoritesRefetching
              }
              onRefresh={handleRefresh}
              tintColor="#BE185D"
              colors={["#BE185D"]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              {category === "Favorites" &&
              search.trim() === ""
                ? "You have no favorite sessions yet."
                : "No sessions match your search."}
            </Text>
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF2F8",
    paddingTop: 14,
  },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 12,
    paddingHorizontal: 12,
  },

  search: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333333",
  },

  clearText: {
    color: "#BE185D",
    fontSize: 13,
    fontWeight: "bold",
    paddingLeft: 8,
  },

  chipsScroll: {
    flexGrow: 0,
    marginBottom: 8,
  },

  chipsContainer: {
    paddingHorizontal: 16,
    gap: 7,
  },

  chip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FBCFE8",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  activeChip: {
    backgroundColor: "#BE185D",
    borderColor: "#BE185D",
  },

  chipText: {
    color: "#9D174D",
    fontSize: 12,
    fontWeight: "600",
  },

  activeChipText: {
    color: "#FFFFFF",
  },

  sessionCount: {
    color: "#777777",
    fontSize: 12,
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 6,
  },

  listContent: {
    paddingBottom: 16,
  },

  button: {
    backgroundColor: "#BE185D",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    marginHorizontal: 20,
    color: "#777777",
    fontSize: 14,
  },

  loader: {
    marginTop: 40,
  },

  messageContainer: {
    marginTop: 20,
  },

  error: {
    textAlign: "center",
    color: "#DC2626",
    fontWeight: "bold",
  },
});