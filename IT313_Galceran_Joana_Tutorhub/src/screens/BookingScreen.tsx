import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useQueryClient } from "@tanstack/react-query";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../RootNavigator";
import FormField from "../components/FormField";

import { useSessions } from "../hooks/useSessions";
import { useMyBookings } from "../hooks/useMyBookings";
import { useAuth } from "../context/AuthContext";
import { createBooking } from "../services/bookingsApi";
import { hasConflict } from "../utils/hasConflict";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "Booking"
>;

export default function BookingScreen({ route }: Props) {
  const { sessionId } = route.params;
  const { session } = useAuth();
  const queryClient = useQueryClient();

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

  const selectedSession = sessions.find(
    (item) => item.id === sessionId
  );

  const bookedIds = new Set(
    bookings.map((item) => item.session_id)
  );

  const bookedSessions = sessions.filter(
    (item) => bookedIds.has(item.id)
  );

  const alreadyBooked = bookedIds.has(sessionId);

  const conflict = selectedSession
    ? hasConflict(selectedSession, bookedSessions)
    : null;

  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const errors = {
    name: !name.trim()
      ? "Please enter your full name."
      : undefined,

    studentId: !/^\d{10}$/.test(studentId.trim())
      ? "Student ID must contain exactly 10 digits."
      : undefined,

    email: !emailPattern.test(email.trim())
      ? "Please enter a valid email address."
      : undefined,

    topic: topic.trim().length < 5
      ? "Topic must contain at least 5 characters."
      : undefined,
  };

  const handleBooking = async () => {
    if (isSubmitting || bookingsLoading || bookingsError) {
      return;
    }

    if (alreadyBooked) {
      Alert.alert(
        "Already Booked",
        "You have already booked this session."
      );
      return;
    }

    setShowErrors(true);

    if (
      errors.name ||
      errors.studentId ||
      errors.email ||
      errors.topic
    ) {
      return;
    }

    if (!session?.user.id) {
      Alert.alert("Error", "Please log in again.");
      return;
    }

    if (!selectedSession) {
      Alert.alert(
        "Error",
        "Selected session is unavailable."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await createBooking(
        session.user.id,
        sessionId,
        studentId.trim(),
        topic.trim()
      );

      await queryClient.invalidateQueries({
        queryKey: ["myBookings", session.user.id],
      });

      Alert.alert(
        "Booking Successful!",
        "Your tutoring session has been booked."
      );

      setShowErrors(false);
    } catch (error) {
      console.error("Booking error:", error);

      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
      ) {
        Alert.alert(
          "Already Booked",
          "You have already booked this session."
        );

        return;
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error
            ? String(error.message)
            : "Something went wrong. Please try again.";

      Alert.alert("Booking Failed", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || bookingsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#f70c6e"
        />

        <Text style={styles.loadingText}>
          Loading session details...
        </Text>
      </View>
    );
  }

  if (isError || bookingsError || !selectedSession) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Unable to load the selected session.
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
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
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>
        Book a Tutoring Session
      </Text>

      <Text style={styles.subtitle}>
        Review your selected session and enter your information.
      </Text>

      <View
        style={[
          styles.sessionCard,
          { borderLeftColor: selectedSession.color },
        ]}
      >
        <Text style={styles.sessionCategory}>
          {selectedSession.category}
        </Text>

        <Text style={styles.sessionTitle}>
          {selectedSession.subject}
        </Text>

        <Text style={styles.sessionInfo}>
          Tutor: {selectedSession.tutor}
        </Text>

        <Text style={styles.sessionInfo}>
          Day: {selectedSession.day}
        </Text>

        <Text style={styles.sessionInfo}>
          Time: {selectedSession.start_time} -{" "}
          {selectedSession.end_time}
        </Text>

        <Text style={styles.sessionInfo}>
          Room: {selectedSession.room}
        </Text>

        <Text style={styles.sessionInfo}>
          Available Seats: {selectedSession.seats}
        </Text>
      </View>

      {alreadyBooked && (
        <View style={styles.bookedBox}>
          <Text style={styles.bookedText}>
            You have already booked this session.
          </Text>
        </View>
      )}

      {conflict && !alreadyBooked && (
        <View style={styles.conflictBox}>
          <Text style={styles.conflictTitle}>
            ⚠ Schedule Conflict
          </Text>

          <Text style={styles.conflictText}>
            This session overlaps with {conflict.subject} on{" "}
            {conflict.day}, from {conflict.start_time} to{" "}
            {conflict.end_time}.
          </Text>

          <Text style={styles.conflictText}>
            You may still continue with your booking.
          </Text>
        </View>
      )}

      <FormField
        label="Student Name"
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        error={showErrors ? errors.name : undefined}
        editable={!isSubmitting && !alreadyBooked}
      />

      <FormField
        label="Student ID"
        placeholder="Enter your 10-digit student ID"
        keyboardType="number-pad"
        maxLength={10}
        value={studentId}
        onChangeText={(value) =>
          setStudentId(value.replace(/\D/g, ""))
        }
        error={
          showErrors ? errors.studentId : undefined
        }
        editable={!isSubmitting && !alreadyBooked}
      />

      <FormField
        label="Email Address"
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        onChangeText={setEmail}
        error={showErrors ? errors.email : undefined}
        editable={!isSubmitting && !alreadyBooked}
      />

      <FormField
        label="Topic or Learning Concern"
        placeholder="What topic do you need help with?"
        multiline
        style={styles.notes}
        value={topic}
        onChangeText={setTopic}
        error={showErrors ? errors.topic : undefined}
        editable={!isSubmitting && !alreadyBooked}
      />

      <TouchableOpacity
        style={[
          styles.button,
          conflict &&
            !alreadyBooked &&
            styles.conflictButton,
          (isSubmitting || alreadyBooked) &&
            styles.disabledButton,
        ]}
        onPress={handleBooking}
        disabled={isSubmitting || alreadyBooked}
      >
        {isSubmitting ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Booking...
            </Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>
            {alreadyBooked
              ? "Already Booked"
              : conflict
                ? "Book Anyway"
                : "Book Session"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8bbdc",
  },

  content: {
    padding: 20,
    paddingBottom: 30,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#facbe5",
    padding: 20,
  },

  loadingText: {
    marginTop: 12,
    color: "#575757",
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#811d45",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: "#777777",
    marginBottom: 20,
    lineHeight: 20,
  },

  sessionCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 5,
    marginBottom: 24,
    elevation: 3,
  },

  sessionCategory: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#BE185D",
  },

  sessionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#a1325f",
    marginVertical: 6,
  },

  sessionInfo: {
    fontSize: 14,
    color: "#444444",
    marginTop: 6,
  },

  conflictBox: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#fab845",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },

  conflictTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#92400E",
    marginBottom: 6,
  },

  conflictText: {
    fontSize: 14,
    color: "#92400E",
    lineHeight: 21,
    marginTop: 4,
  },

  bookedBox: {
    backgroundColor: "#FCE7F3",
    borderWidth: 1,
    borderColor: "#F9A8D4",
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },

  bookedText: {
    color: "#9D174D",
    fontWeight: "600",
    textAlign: "center",
  },

  notes: {
    height: 100,
    textAlignVertical: "top",
  },

  button: {
    backgroundColor: "#BE185D",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },

  conflictButton: {
    backgroundColor: "#B45309",
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  error: {
    color: "#DC2626",
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 16,
  },

  retryButton: {
    backgroundColor: "#BE185D",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
});