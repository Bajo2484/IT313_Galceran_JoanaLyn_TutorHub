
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
  const search = useFilterStore((state) => state.search);
  const category = useFilterStore((state) => state.category);
  const setSearch = useFilterStore((state) => state.setSearch);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clearFilters = useFilterStore((state) => state.clearFilters);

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
    () => sessions.filter((item) => bookedIds.has(item.id)),
    [sessions, bookedIds]
  );

  const conflictIds = useMemo(
    () =>
      new Set(
        sessions
          .filter(
            (item) => hasConflict(item, bookedSessions) !== null
          )
          .map((item) => item.id)
      ),
    [sessions, bookedSessions]
  );

  const filteredSessions = useMemo(() => {
    if (category === "Favorites") {
      const favoriteSessions = sessions.filter((item) =>
        favoriteIds.has(item.id)
      );

      return filterSessions(favoriteSessions, search, "All");
    }

    return filterSessions(sessions, search, category);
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

  const isRefreshing =
    isRefetching || bookingsRefetching || favoritesRefetching;

  return (
    <View style={styles.container}>
      {/* Search Section */}
      <View style={styles.searchRow}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.search}
          placeholder="Search subject or tutor..."
          placeholderTextColor="#B09AA5"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch("")}
            style={styles.clearSearch}
          >
            <Text style={styles.clearSearchText}>×</Text>
          </TouchableOpacity>
        )}

        {(search !== "" || category !== "All") && (
          <TouchableOpacity
            onPress={handleClear}
            style={styles.clearButton}
          >
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContainer}
      >
        {categories.map((item) => {
          const isActive = category === item;

          return (
            <TouchableOpacity
              key={item}
              onPress={() => setCategory(item)}
              activeOpacity={0.75}
              style={[
                styles.chip,
                isActive && styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  isActive && styles.activeChipText,
                ]}
              >
                {item === "Favorites" ? "♥ Favorites" : item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Loading State */}
      {isLoading || bookingsLoading || favoritesLoading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            testID="sessions-loading"
            size="large"
            color="#BE185D"
          />
          <Text style={styles.stateSubtitle}>
            Loading tutoring sessions...
          </Text>
        </View>
      ) : isError || bookingsError || favoritesError ? (
        /* Error State */
        <View style={styles.stateContainer}>
          <View style={styles.stateIcon}>
            <Text style={styles.stateIconText}>!</Text>
          </View>

          <Text style={styles.stateTitle}>
            Something went wrong
          </Text>

          <Text style={styles.stateSubtitle}>
            Failed to load your tutoring sessions. Check your
            internet connection and try again.
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRefresh}
            activeOpacity={0.8}
          >
            <Text style={styles.retryButtonText}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Sessions List */
        <FlatList
          data={filteredSessions}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  {category === "Favorites"
                    ? "My Favorites"
                    : "Available Sessions"}
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Find a tutoring session that suits you.
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countNumber}>
                  {filteredSessions.length}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              booked={bookedIds.has(item.id)}
              conflict={conflictIds.has(item.id)}
              favorite={favoriteIds.has(item.id)}
              favoritePending={
                favoriteMutation.isPending &&
                favoriteMutation.variables?.sessionId === item.id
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
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#BE185D"
              colors={["#BE185D"]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>
                {category === "Favorites" ? "♥" : "⌕"}
              </Text>

              <Text style={styles.emptyTitle}>
                {category === "Favorites" && search.trim() === ""
                  ? "No Favorites Yet"
                  : "No Sessions Found"}
              </Text>

              <Text style={styles.emptyDescription}>
                {category === "Favorites" && search.trim() === ""
                  ? "Save your favorite tutoring sessions and they will appear here."
                  : "Try searching another subject or choosing a different category."}
              </Text>

              {(search !== "" || category !== "All") && (
                <TouchableOpacity
                  onPress={handleClear}
                  style={styles.emptyClearButton}
                >
                  <Text style={styles.emptyClearText}>
                    Clear Filters
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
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
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 49,
  },

  searchIcon: {
    fontSize: 25,
    color: "#BE185D",
    marginRight: 9,
  },

  search: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#831843",
  },

  clearSearch: {
    paddingHorizontal: 6,
  },

  clearSearchText: {
    color: "#9D174D",
    fontSize: 22,
    fontWeight: "500",
  },

  clearButton: {
    borderLeftWidth: 1,
    borderLeftColor: "#FBCFE8",
    paddingLeft: 10,
    marginLeft: 5,
  },

  clearText: {
    color: "#BE185D",
    fontSize: 12,
    fontWeight: "700",
  },

  chipsScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },

  chipsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },

  chip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FBCFE8",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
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

  listContent: {
    paddingBottom: 24,
    flexGrow: 1,
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 5,
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#831843",
    fontSize: 19,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: "#A17B8C",
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#FCE7F3",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    justifyContent: "center",
    alignItems: "center",
  },

  countNumber: {
    color: "#BE185D",
    fontSize: 14,
    fontWeight: "800",
  },

  stateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingBottom: 50,
  },

  stateIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FCE7F3",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },

  stateIconText: {
    color: "#BE185D",
    fontSize: 24,
    fontWeight: "800",
  },

  stateTitle: {
    color: "#831843",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },

  stateSubtitle: {
    color: "#A17B8C",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 12,
  },

  retryButton: {
    backgroundColor: "#BE185D",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingTop: 65,
  },

  emptyIcon: {
    color: "#BE185D",
    fontSize: 35,
    marginBottom: 12,
  },

  emptyTitle: {
    color: "#831843",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
  },

  emptyDescription: {
    color: "#A17B8C",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  emptyClearButton: {
    backgroundColor: "#BE185D",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 18,
  },

  emptyClearText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
