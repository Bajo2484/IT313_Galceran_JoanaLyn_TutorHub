
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Location from "expo-location";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../context/AuthContext";
import { useMyBookings } from "../hooks/useMyBookings";
import { distanceM } from "../utils/location";
import { checkInBooking } from "../services/checkInApi";

export default function MyBookingsScreen() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [checkingInId, setCheckingInId] = useState<number | null>(null);

  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useMyBookings(session?.user.id);

  async function handleCheckIn(booking: any) {
    const tutoringSession = booking.sessions;

    if (
      !tutoringSession ||
      typeof tutoringSession.lat !== "number" ||
      typeof tutoringSession.lng !== "number"
    ) {
      Alert.alert("Error", "Session location is unavailable.");
      return;
    }

    try {
      setCheckingInId(booking.id);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow location access to check in."
        );
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const distance = distanceM(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude,
        tutoringSession.lat,
        tutoringSession.lng
      );

      if (!Number.isFinite(distance)) {
        Alert.alert(
          "Error",
          "Unable to determine your distance from the session."
        );
        return;
      }

      if (distance > 200) {
        Alert.alert(
          "Too Far Away",
          `You are approximately ${Math.round(distance)} meters away. You must be within 200 meters to check in.`
        );
        return;
      }

      await checkInBooking(booking.id);

      await queryClient.invalidateQueries({
        queryKey: ["myBookings", session?.user.id],
      });

      Alert.alert(
        "Success",
        "You have successfully checked in!"
      );
    } catch (err) {
      Alert.alert(
        "Check-in Failed",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setCheckingInId(null);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#BE185D" />
        <Text style={styles.loadingText}>
          Loading your bookings...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyIconText}>!</Text>
        </View>

        <Text style={styles.emptyTitle}>
          Unable to Load Bookings
        </Text>

        <Text style={styles.emptyDescription}>
          {error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."}
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => {
            void refetch();
          }}
        >
          <Text style={styles.buttonText}>
            Try Again
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          My Bookings
        </Text>

        <Text style={styles.subtitle}>
          Keep track of your tutoring sessions.
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>B</Text>
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryNumber}>
              {bookings.length}
            </Text>

            <Text style={styles.summaryLabel}>
              Total Bookings
            </Text>
          </View>
        </View>
      </View>

      {/* Booking List */}
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={() => {
          void refetch();
        }}
        contentContainerStyle={[
          styles.listContent,
          bookings.length === 0 && styles.emptyContainer,
        ]}
        ListHeaderComponent={
  bookings.length > 0 ? (
    <View style={styles.listHeader}>
      <Text style={styles.listTitle}>
        Your Sessions
      </Text>

      <Text style={styles.listCount}>
        {bookings.length}{" "}
        {bookings.length === 1 ? "session" : "sessions"}
      </Text>
    </View>
  ) : undefined
}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>B</Text>
            </View>

            <Text style={styles.emptyTitle}>
              No Bookings Yet
            </Text>

            <Text style={styles.emptyDescription}>
              Your booked tutoring sessions will appear here.
              Explore available sessions and reserve your spot!
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isCheckingIn = checkingInId === item.id;
          const tutoringSession = item.sessions;

          return (
            <View style={styles.card}>
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View style={styles.subjectContainer}>
                  <Text style={styles.subject}>
                    {tutoringSession?.subject || item.topic}
                  </Text>

                  <Text style={styles.topicLabel}>
                    Tutoring Session
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    item.checked_in
                      ? styles.checkedInBadge
                      : styles.bookedBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      item.checked_in
                        ? styles.checkedInText
                        : styles.bookedText,
                    ]}
                  >
                    {item.checked_in
                      ? "Checked In"
                      : "Booked"}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Booking Information */}
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text style={styles.infoIconText}>T</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Tutor
                  </Text>

                  <Text style={styles.infoValue}>
                    {tutoringSession?.tutor || "Not available"}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text style={styles.infoIconText}>D</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Day
                  </Text>

                  <Text style={styles.infoValue}>
                    {tutoringSession?.day || "Not available"}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text style={styles.infoIconText}>H</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Time
                  </Text>

                  <Text style={styles.infoValue}>
                    {tutoringSession?.start_time || "N/A"} -{" "}
                    {tutoringSession?.end_time || "N/A"}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Text style={styles.infoIconText}>R</Text>
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    Room
                  </Text>

                  <Text style={styles.infoValue}>
                    {tutoringSession?.room || "Not available"}
                  </Text>
                </View>
              </View>

              <View style={styles.studentInfo}>
                <Text style={styles.studentLabel}>
                  Student ID
                </Text>

                <Text style={styles.studentValue}>
                  {item.student_id}
                </Text>
              </View>

              {/* Check-in Button */}
              {!item.checked_in && (
                <TouchableOpacity
                  style={[
                    styles.checkInButton,
                    isCheckingIn && styles.disabled,
                  ]}
                  onPress={() => handleCheckIn(item)}
                  disabled={checkingInId !== null}
                  activeOpacity={0.8}
                >
                  {isCheckingIn ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>
                      Check In
                    </Text>
                  )}
                </TouchableOpacity>
              )}

              {item.checked_in && (
                <View style={styles.successMessage}>
                  <Text style={styles.successMessageText}>
                    ✓ You have checked in successfully.
                  </Text>
                </View>
              )}
            </View>
          );
        }}
      />

      <Text style={styles.footerText}>
        Learn better with TutorHub.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF2F8",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#831843",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: "#9D174D",
    marginBottom: 18,
  },

  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#FBCFE8",
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FCE7F3",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  summaryIconText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#BE185D",
  },

  summaryContent: {
    flex: 1,
  },

  summaryNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#831843",
  },

  summaryLabel: {
    fontSize: 12,
    color: "#9D174D",
    marginTop: 2,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexGrow: 1,
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  listTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#831843",
  },

  listCount: {
    fontSize: 12,
    color: "#9D174D",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  subjectContainer: {
    flex: 1,
  },

  subject: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#831843",
    marginBottom: 5,
  },

  topicLabel: {
    fontSize: 12,
    color: "#9CA3AF",
  },

  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  bookedBadge: {
    backgroundColor: "#FCE7F3",
  },

  checkedInBadge: {
    backgroundColor: "#DCFCE7",
  },

  statusText: {
    fontSize: 11,
    fontWeight: "bold",
  },

  bookedText: {
    color: "#BE185D",
  },

  checkedInText: {
    color: "#15803D",
  },

  divider: {
    height: 1,
    backgroundColor: "#FCE7F3",
    marginVertical: 15,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#FCE7F3",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  infoIconText: {
    color: "#BE185D",
    fontSize: 15,
    fontWeight: "bold",
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    marginBottom: 3,
  },

  infoValue: {
    fontSize: 14,
    color: "#831843",
    fontWeight: "600",
  },

  studentInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF7FB",
    padding: 12,
    borderRadius: 11,
    marginTop: 3,
    marginBottom: 15,
  },

  studentLabel: {
    fontSize: 12,
    color: "#9D174D",
  },

  studentValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#831843",
  },

  checkInButton: {
    backgroundColor: "#BE185D",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 49,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },

  successMessage: {
    backgroundColor: "#F0FDF4",
    borderRadius: 11,
    padding: 13,
    alignItems: "center",
  },

  successMessageText: {
    color: "#15803D",
    fontSize: 12,
    fontWeight: "600",
  },

  emptyContainer: {
    justifyContent: "center",
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#FCE7F3",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  emptyIconText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#BE185D",
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#831843",
    marginBottom: 8,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 13,
    color: "#9D174D",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    backgroundColor: "#FDF2F8",
  },

  loadingText: {
    fontSize: 14,
    color: "#831843",
    marginTop: 14,
  },

  primaryButton: {
    backgroundColor: "#BE185D",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  disabled: {
    opacity: 0.5,
  },

  footerText: {
    color: "#BE185D",
    fontSize: 11,
    textAlign: "center",
    paddingVertical: 12,
    fontWeight: "500",
  },
});
