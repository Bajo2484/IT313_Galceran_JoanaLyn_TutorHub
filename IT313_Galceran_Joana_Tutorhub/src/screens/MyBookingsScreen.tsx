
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

      Alert.alert("Success", "You have successfully checked in!");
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
        <ActivityIndicator size="large" color="#6C3483" />
        <Text style={styles.subtitle}>Loading your bookings...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Failed to load bookings.</Text>
        <Text style={styles.subtitle}>
          {error instanceof Error ? error.message : "Please try again."}
        </Text>
        <Text style={styles.retry} onPress={() => refetch()}>
          Try Again
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>
      <Text style={styles.subtitle}>
        Your booked tutoring sessions
      </Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        refreshing={isRefetching}
        onRefresh={() => refetch()}
        contentContainerStyle={
          bookings.length === 0 ? styles.emptyContainer : undefined
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            You have no bookings yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.subject}>
              {item.sessions?.subject || item.topic}
            </Text>

            <Text style={styles.info}>
              Student ID: {item.student_id}
            </Text>

            <Text style={styles.info}>
              Tutor: {item.sessions?.tutor || "Not available"}
            </Text>

            <Text style={styles.info}>
              Day: {item.sessions?.day || "Not available"}
            </Text>

            <Text style={styles.info}>
              Time: {item.sessions?.start_time || "N/A"} -{" "}
              {item.sessions?.end_time || "N/A"}
            </Text>

            <Text style={styles.info}>
              Room: {item.sessions?.room || "Not available"}
            </Text>

            <Text
              style={[
                styles.status,
                {
                  color: item.checked_in ? "#27AE60" : "#D68910",
                },
              ]}
            >
              {item.checked_in ? "Checked In" : "Booked"}
            </Text>

            {!item.checked_in && (
              <TouchableOpacity
                style={styles.checkInButton}
                onPress={() => handleCheckIn(item)}
                disabled={checkingInId !== null}
              >
                <Text style={styles.buttonText}>
                  {checkingInId === item.id
                    ? "Checking in..."
                    : "Check In"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F4FA",
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F7F4FA",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#6C3483",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#777777",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderLeftWidth: 5,
    borderLeftColor: "#8E44AD",
    elevation: 3,
  },
  subject: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#6C3483",
    marginBottom: 10,
  },
  info: {
    fontSize: 14,
    color: "#444444",
    marginTop: 5,
  },
  status: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 12,
  },
  checkInButton: {
    backgroundColor: "#6C3483",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  empty: {
    textAlign: "center",
    color: "#777777",
    fontSize: 15,
  },
  error: {
    color: "#C0392B",
    fontWeight: "bold",
    marginBottom: 10,
  },
  retry: {
    color: "#6C3483",
    fontWeight: "bold",
    marginTop: 12,
  },
});
