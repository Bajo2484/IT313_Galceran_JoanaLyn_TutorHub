
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import { useAuth } from "../context/AuthContext";
import { useMyBookings } from "../hooks/useMyBookings";

import {
  useProfilePhoto,
  useUploadProfilePhoto,
} from "../hooks/useProfilePhoto";

export default function ProfileScreen() {
  const { session, signOutUser } = useAuth();
  const userId = session?.user.id;

  const [picking, setPicking] = useState(false);

  const { image, isLoading, isError } = useProfilePhoto(userId);
  const uploadMutation = useUploadProfilePhoto(userId);
  const { data: bookings = [] } = useMyBookings(userId);

  const checkedInCount = bookings.filter(
    (item) => item.checked_in
  ).length;

  const busy = picking || uploadMutation.isPending;

  async function handlePhoto(source: "gallery" | "camera") {
    if (!userId || busy) return;

    try {
      setPicking(true);

      const permission =
        source === "gallery"
          ? await ImagePicker.requestMediaLibraryPermissionsAsync()
          : await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert(
            "Permission Blocked",
            "Please enable permission in your phone settings.",
            [
              { text: "Cancel", style: "cancel" },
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
            "Please allow access to select a profile photo."
          );
        }
        return;
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      };

      const result =
        source === "gallery"
          ? await ImagePicker.launchImageLibraryAsync(options)
          : await ImagePicker.launchCameraAsync(options);

      if (result.canceled) return;

      const base64 = result.assets[0]?.base64;

      if (!base64) {
        Alert.alert(
          "Photo Error",
          "Unable to read the selected photo."
        );
        return;
      }

      await uploadMutation.mutateAsync(base64);

      Alert.alert("Success", "Your profile photo has been saved.");
    } catch (error) {
      console.error("Profile photo error:", error);

      Alert.alert(
        "Upload Failed",
        "Unable to save your profile photo. Please try again."
      );
    } finally {
      setPicking(false);
    }
  }

  function handleLogout() {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await signOutUser();
            } catch {
              Alert.alert(
                "Error",
                "Unable to logout. Please try again."
              );
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Text style={styles.headerSubtitle}>
          Manage your TutorHub account
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarWrapper}>
          {isLoading ? (
            <View style={styles.avatarPlaceholder}>
              <ActivityIndicator size="large" color="#BE185D" />
            </View>
          ) : image ? (
            <Image source={{ uri: image }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>No photo</Text>
            </View>
          )}

          <View style={styles.cameraBadge}>
            <Text style={styles.cameraBadgeText}>+</Text>
          </View>
        </View>

        <Text style={styles.email}>
          {session?.user.email || "No email available"}
        </Text>

        <Text style={styles.accountLabel}>TutorHub Account</Text>

        {isError && (
          <Text style={styles.error}>
            Unable to load your profile photo.
          </Text>
        )}

        {busy && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#BE185D" />
            <Text style={styles.loadingText}>
              {uploadMutation.isPending
                ? "Saving photo..."
                : "Please wait..."}
            </Text>
          </View>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, busy && styles.disabled]}
            onPress={() => handlePhoto("gallery")}
            disabled={busy}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Choose Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.cameraButton, busy && styles.disabled]}
            onPress={() => handlePhoto("camera")}
            disabled={busy}
            activeOpacity={0.8}
          >
            <Text style={styles.cameraText}>Take Photo</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Booking Overview</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{checkedInCount}</Text>
            <Text style={styles.statLabel}>Checked In</Text>
          </View>
        </View>
      </View>

      <View style={styles.accountSection}>
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.accountInfo}>
          <Text style={styles.accountInfoTitle}>Email Address</Text>
          <Text style={styles.accountInfoValue}>
            {session?.user.email || "No email available"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.logoutButton, busy && styles.disabled]}
        onPress={handleLogout}
        disabled={busy}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>TutorHub · Your learning community</Text>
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 35,
  },

  header: {
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#831843",
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#9D7187",
    marginTop: 5,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: 15,
  },

  avatar: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: "#EC4899",
  },

  avatarPlaceholder: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: "#FCE7F3",
    borderWidth: 2,
    borderColor: "#EC4899",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#9D174D",
    fontSize: 13,
    fontWeight: "600",
  },

  cameraBadge: {
    position: "absolute",
    right: 2,
    bottom: 3,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#BE185D",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraBadgeText: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
    lineHeight: 24,
  },

  email: {
    fontSize: 15,
    fontWeight: "700",
    color: "#831843",
    textAlign: "center",
    flexShrink: 1,
  },

  accountLabel: {
    color: "#A78B9A",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 20,
  },

  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },

  button: {
    flex: 1,
    backgroundColor: "#BE185D",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  cameraButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BE185D",
    paddingVertical: 13,
    borderRadius: 11,
    alignItems: "center",
  },

  cameraText: {
    color: "#BE185D",
    fontWeight: "700",
    fontSize: 13,
  },

  section: {
    marginTop: 25,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#831843",
    marginBottom: 12,
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    paddingVertical: 20,
    paddingHorizontal: 10,
    alignItems: "center",
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },

  statNumber: {
    color: "#BE185D",
    fontSize: 27,
    fontWeight: "800",
  },

  statLabel: {
    color: "#8B7180",
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },

  accountSection: {
    marginTop: 25,
  },

  accountInfo: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 14,
  },

  accountInfoTitle: {
    color: "#A78B9A",
    fontSize: 12,
    marginBottom: 6,
  },

  accountInfoValue: {
    color: "#831843",
    fontSize: 14,
    fontWeight: "600",
  },

  logoutButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 13,
    padding: 15,
    alignItems: "center",
    marginTop: 25,
  },

  logoutText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 14,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 15,
  },

  loadingText: {
    color: "#BE185D",
    fontSize: 13,
  },

  disabled: {
    opacity: 0.5,
  },

  error: {
    color: "#DC2626",
    fontSize: 12,
    marginBottom: 12,
    textAlign: "center",
  },

  footer: {
    color: "#B08A9D",
    fontSize: 11,
    textAlign: "center",
    marginTop: 22,
  },
});
