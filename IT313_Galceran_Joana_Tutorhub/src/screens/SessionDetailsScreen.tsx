import * as Location from "expo-location";
import { useQueryClient } from "@tanstack/react-query";
import { distanceM } from "../utils/location";
import { checkInBooking } from "../services/checkInApi";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import * as Notifications from "expo-notifications";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../RootNavigator";
import { useSessions } from "../hooks/useSessions";
import { useMyBookings } from "../hooks/useMyBookings";
import { useCancelBooking } from "../hooks/useCancelBooking";
import { useAuth } from "../context/AuthContext";

import {
  requestReminderPermission,
  scheduleReminder,
  cancelReminder,
} from "../services/notificationApi";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "SessionDetails"
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [checkingIn, setCheckingIn] = useState(false);
  

  const [reminderId, setReminderId] =
    useState<string | null>(null);

  const [reminderBusy, setReminderBusy] = useState(false);

  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
  } = useSessions();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isError: bookingsError,
    refetch: refetchBookings,
  } = useMyBookings(session?.user.id);

  const cancelMutation = useCancelBooking();

  const tutoringSession = sessions.find(
    (item) => item.id === sessionId
  );

  const booking = bookings.find(
    (item) => item.session_id === sessionId
  );

  useEffect(() => {
    if (tutoringSession) {
      navigation.setOptions({
        title: tutoringSession.subject,
      });
    }
  }, [navigation, tutoringSession]);

  useEffect(() => {
    const subscription =
      Notifications.addNotificationReceivedListener(
        (notification) => {
          setReminderId((currentId) =>
            currentId === notification.request.identifier
              ? null
              : currentId
          );
        }
      );

    return () => subscription.remove();
  }, []);

  async function handleReminder() {
    if (!tutoringSession || !booking || reminderBusy) {
      return;
    }

    try {
      setReminderBusy(true);

      if (reminderId) {
        await cancelReminder(reminderId);
        setReminderId(null);

        Alert.alert(
          "Reminder Cancelled",
          "Your session reminder has been cancelled."
        );

        return;
      }

      const permission =
        await requestReminderPermission();

      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert(
            "Notifications Blocked",
            "Enable notifications in your phone settings.",
            [
              {
                text: "Cancel",
                style: "cancel",
              },
              {
                text: "Open Settings",
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ]
          );
        } else {
          Alert.alert(
            "Permission Required",
            "Please allow notifications to receive reminders."
          );
        }

        return;
      }

      const id = await scheduleReminder(
        tutoringSession.subject,
        tutoringSession.room
      );

      setReminderId(id);

      Alert.alert(
        "Reminder Set",
        "You will receive a notification in 10 seconds."
      );
    } catch (error) {
  console.error("Reminder error:", error);

  Alert.alert(
    "Reminder Failed",
    "Please try again."
  );
} finally {
      setReminderBusy(false);
    }
  }

  async function handleCheckIn() {
  if (!booking || !tutoringSession || booking.checked_in) {
    return;
  }

  try {
    setCheckingIn(true);

    const permission =
      await Location.requestForegroundPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow location access to check in."
      );
      return;
    }

    const location =
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

    const distance = distanceM(
      location.coords.latitude,
      location.coords.longitude,
      tutoringSession.lat,
      tutoringSession.lng
    );

    if (!Number.isFinite(distance)) {
      Alert.alert("Error", "Session location is unavailable.");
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
  } catch (error) {
    console.error("Check-in error:", error);

    Alert.alert(
      "Check-in Failed",
      "Please try again."
    );
  } finally {
    setCheckingIn(false);
  }
}

  function handleCancelBooking() {
    if (!booking) return;

    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        {
          text: "No",
          style: "cancel",
        },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelMutation.mutate(booking.id, {
              onSuccess: async () => {
                if (reminderId) {
                  try {
                    await cancelReminder(reminderId);
                    setReminderId(null);
                  } catch {
                    Alert.alert(
                      "Booking Cancelled",
                      "Your booking was cancelled, but the reminder could not be removed."
                    );
                    return;
                  }
                }

                Alert.alert(
                  "Success",
                  "Your booking has been cancelled."
                );
              },
              onError: () => {
                Alert.alert(
                  "Cancellation Failed",
                  "Please try again."
                );
              },
            });
          },
        },
      ]
    );
  }

  if (isLoading || bookingsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#b11c5a"
        />

        <Text style={styles.description}>
          Loading session details...
        </Text>
      </View>
    );
  }

  if (isError || bookingsError || !tutoringSession) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Unable to load session details.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => {
            void refetch();
            void refetchBookings();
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
    <ScrollView contentContainerStyle={styles.container}>
      <View
        style={[
          styles.banner,
          { backgroundColor: tutoringSession.color },
        ]}
      >
        <Text style={styles.initial}>
          {tutoringSession.subject.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Text style={styles.subject}>
        {tutoringSession.subject}
      </Text>

      <Text style={styles.category}>
        {tutoringSession.category} · {tutoringSession.seats} seats
      </Text>

      <Text style={styles.description}>
        {tutoringSession.description}
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Tutor</Text>

        <Text style={styles.value}>
          {tutoringSession.tutor}
        </Text>

        <Text style={styles.label}>Day</Text>

        <Text style={styles.value}>
          {tutoringSession.day}
        </Text>

        <Text style={styles.label}>Time</Text>

        <Text style={styles.value}>
          {tutoringSession.start_time} - {tutoringSession.end_time}
        </Text>

        <Text style={styles.label}>Room</Text>

        <Text style={styles.value}>
          {tutoringSession.room}
        </Text>
      </View>

      {booking ? (
        <>
          <Text style={styles.bookedStatus}>
            {booking.checked_in
              ? "Checked In"
              : "You booked this session."}
          </Text>

{!booking.checked_in && (
  <TouchableOpacity
    style={[
      styles.reminderButton,
      styles.primaryButton,
      checkingIn && styles.disabled,
    ]}
    onPress={handleCheckIn}
    disabled={
      checkingIn ||
      reminderBusy ||
      cancelMutation.isPending
    }
  >
    <Text style={styles.buttonText}>
      {checkingIn ? "Checking in..." : "Check In"}
    </Text>
  </TouchableOpacity>
)}

          <TouchableOpacity
            style={[
              styles.reminderButton,
              reminderBusy && styles.disabled,
            ]}
            onPress={handleReminder}
            disabled={
              reminderBusy || cancelMutation.isPending
            }
          >
            <Text style={styles.reminderText}>
              {reminderBusy
                ? "Please wait..."
                : reminderId
                ? "Cancel Reminder"
                : "Remind Me"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cancelButton,
              cancelMutation.isPending && styles.disabled,
            ]}
            onPress={handleCancelBooking}
            disabled={
              cancelMutation.isPending || reminderBusy
            }
          >
            <Text style={styles.cancelText}>
              {cancelMutation.isPending
                ? "Cancelling..."
                : "Cancel Booking"}
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() =>
            navigation.navigate("Booking", {
              sessionId: tutoringSession.id,
            })
          }
        >
          <Text style={styles.buttonText}>
            Book Session
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FDF2F8",
    padding: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#ffe6f4",
  },

  banner: {
    height: 110,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  initial: {
    fontSize: 48,
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  subject: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ac155181",
    marginBottom: 6,
  },

  category: {
    fontSize: 13,
    color: "#9D174D",
    marginBottom: 12,
  },

  description: {
    fontSize: 14,
    color: "#444444",
    lineHeight: 21,
    marginBottom: 16,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    marginBottom: 16,
    elevation: 2,
  },

  label: {
    fontSize: 12,
    color: "#777777",
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: "600",
    color: "#831843",
    marginBottom: 12,
  },

  primaryButton: {
    backgroundColor: "#BE185D",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  bookedStatus: {
    color: "#16A34A",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 14,
  },

  reminderButton: {
    backgroundColor: "#FBCFE8",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  reminderText: {
    color: "#831843",
    fontSize: 15,
    fontWeight: "bold",
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: "#DC2626",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  cancelText: {
    color: "#DC2626",
    fontWeight: "bold",
    fontSize: 15,
  },

  disabled: {
    opacity: 0.5,
  },

  error: {
    color: "#DC2626",
    fontWeight: "bold",
    marginBottom: 16,
  },
});