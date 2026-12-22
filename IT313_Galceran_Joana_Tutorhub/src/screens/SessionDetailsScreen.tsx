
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
  const [reminderId, setReminderId] = useState<string | null>(null);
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

      const permission = await requestReminderPermission();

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
        Alert.alert(
          "Error",
          "Session location is unavailable."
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
          color="#BE185D"
        />
        <Text style={styles.loadingText}>
          Loading session details...
        </Text>
      </View>
    );
  }

  if (isError || bookingsError || !tutoringSession) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Unable to Load Session
        </Text>

        <Text style={styles.errorDescription}>
          Something went wrong while loading the session details.
          Please try again.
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
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Session Header */}
      <View
        style={[
          styles.banner,
          { backgroundColor: tutoringSession.color },
        ]}
      >
        <View style={styles.initialCircle}>
          <Text style={styles.initial}>
            {tutoringSession.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.bannerCaption}>
          TUTORHUB LEARNING SESSION
        </Text>
      </View>

      {/* Subject Information */}
      <View style={styles.headingSection}>
        <Text style={styles.subject}>
          {tutoringSession.subject}
        </Text>

        <View style={styles.categoryRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {tutoringSession.category}
            </Text>
          </View>

          <Text style={styles.seatsText}>
            {tutoringSession.seats} seats available
          </Text>
        </View>
      </View>

      {/* Description */}
      <View style={styles.descriptionCard}>
        <Text style={styles.sectionTitle}>
          About This Session
        </Text>

        <Text style={styles.description}>
          {tutoringSession.description}
        </Text>
      </View>

      {/* Session Details */}
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          Session Information
        </Text>

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>T</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Tutor</Text>
            <Text style={styles.value}>
              {tutoringSession.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>D</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Day</Text>
            <Text style={styles.value}>
              {tutoringSession.day}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>H</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Time</Text>
            <Text style={styles.value}>
              {tutoringSession.start_time} -{" "}
              {tutoringSession.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>R</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Room</Text>
            <Text style={styles.value}>
              {tutoringSession.room}
            </Text>
          </View>
        </View>
      </View>

      {/* Booking Actions */}
      {booking ? (
        <View style={styles.bookingCard}>
          <Text style={styles.sectionTitle}>
            Your Booking
          </Text>

          <View
            style={[
              styles.statusBadge,
              booking.checked_in
                ? styles.checkedInBadge
                : styles.bookedBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                booking.checked_in
                  ? styles.checkedInText
                  : styles.bookedText,
              ]}
            >
              {booking.checked_in
                ? "✓  Checked In"
                : "✓  Booking Confirmed"}
            </Text>
          </View>

          <Text style={styles.bookingDescription}>
            {booking.checked_in
              ? "You have successfully checked in for this session."
              : "Your booking is confirmed. You can check in when you are near the session location."}
          </Text>

          {!booking.checked_in && (
            <TouchableOpacity
              style={[
                styles.primaryButton,
                styles.actionSpacing,
                (checkingIn ||
                  reminderBusy ||
                  cancelMutation.isPending) &&
                  styles.disabled,
              ]}
              onPress={handleCheckIn}
              disabled={
                checkingIn ||
                reminderBusy ||
                cancelMutation.isPending
              }
            >
              {checkingIn ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  Check In
                </Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.reminderButton,
              styles.actionSpacing,
              (reminderBusy || cancelMutation.isPending) &&
                styles.disabled,
            ]}
            onPress={handleReminder}
            disabled={
              reminderBusy || cancelMutation.isPending
            }
          >
            {reminderBusy ? (
              <ActivityIndicator color="#831843" />
            ) : (
              <Text style={styles.reminderText}>
                {reminderId
                  ? "Cancel Reminder"
                  : "Set Session Reminder"}
              </Text>
            )}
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
        </View>
      ) : (
        <View style={styles.bookingCard}>
          <Text style={styles.sectionTitle}>
            Ready to Join?
          </Text>

          <Text style={styles.bookingDescription}>
            Book this tutoring session to reserve your place.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              navigation.navigate("Booking", {
                sessionId: tutoringSession.id,
              })
            }
          >
            <Text style={styles.buttonText}>
              Book This Session
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.footerText}>
        Learn better with TutorHub.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FDF2F8",
  },

  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    backgroundColor: "#FDF2F8",
  },

  loadingText: {
    color: "#831843",
    fontSize: 14,
    marginTop: 14,
    fontWeight: "500",
  },

  banner: {
    height: 165,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
    overflow: "hidden",
  },

  initialCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },

  initial: {
    fontSize: 42,
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  bannerCaption: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
    marginTop: 12,
  },

  headingSection: {
    marginBottom: 20,
  },

  subject: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#831843",
    marginBottom: 12,
  },

  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },

  categoryBadge: {
    backgroundColor: "#FCE7F3",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
  },

  categoryText: {
    color: "#BE185D",
    fontSize: 12,
    fontWeight: "bold",
  },

  seatsText: {
    color: "#9D174D",
    fontSize: 13,
  },

  descriptionCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#831843",
    marginBottom: 16,
  },

  description: {
    fontSize: 14,
    color: "#6B5561",
    lineHeight: 23,
  },

  detailsCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    marginBottom: 16,
    elevation: 2,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#FCE7F3",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  infoIconText: {
    color: "#BE185D",
    fontSize: 17,
    fontWeight: "bold",
  },

  infoContent: {
    flex: 1,
  },

  label: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: "600",
    color: "#831843",
  },

  infoDivider: {
    height: 1,
    backgroundColor: "#FCE7F3",
    marginVertical: 10,
  },

  bookingCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    marginBottom: 16,
    elevation: 2,
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
  },

  bookedBadge: {
    backgroundColor: "#FCE7F3",
  },

  checkedInBadge: {
    backgroundColor: "#DCFCE7",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },

  bookedText: {
    color: "#BE185D",
  },

  checkedInText: {
    color: "#15803D",
  },

  bookingDescription: {
    color: "#6B5561",
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 16,
  },

  primaryButton: {
    backgroundColor: "#BE185D",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  actionSpacing: {
    marginBottom: 12,
  },

  reminderButton: {
    backgroundColor: "#FCE7F3",
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },

  reminderText: {
    color: "#831843",
    fontSize: 14,
    fontWeight: "bold",
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 13,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF7F7",
    minHeight: 50,
  },

  cancelText: {
    color: "#DC2626",
    fontWeight: "bold",
    fontSize: 14,
  },

  disabled: {
    opacity: 0.5,
  },

  errorTitle: {
    color: "#831843",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },

  errorDescription: {
    color: "#6B5561",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },

  footerText: {
    color: "#BE185D",
    textAlign: "center",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 8,
  },
});
