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

  const {
    image,
    isLoading,
    isError,
  } = useProfilePhoto(userId);

  const uploadMutation = useUploadProfilePhoto(userId);

  const { data: bookings = [] } = useMyBookings(userId);

  const checkedInCount = bookings.filter(
    (item) => item.checked_in
  ).length;

  const busy = picking || uploadMutation.isPending;

  async function handlePhoto(
    source: "gallery" | "camera"
  ) {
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
          ? await ImagePicker.launchImageLibraryAsync(
              options
            )
          : await ImagePicker.launchCameraAsync(
              options
            );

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

      Alert.alert(
        "Success",
        "Your profile photo has been saved."
      );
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
        {
          text: "Cancel",
          style: "cancel",
        },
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
      contentContainerStyle={styles.container}
    >
      {isLoading ? (
        <View style={styles.avatarPlaceholder}>
          <ActivityIndicator
            size="large"
            color="#BE185D"
          />
        </View>
      ) : image ? (
        <Image
          source={{ uri: image }}
          style={styles.avatar}
        />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>No photo</Text>
        </View>
      )}

      <Text style={styles.email}>
        {session?.user.email || "No email available"}
      </Text>

      <Text style={styles.summary}>
        {bookings.length} bookings · {checkedInCount} checked in
      </Text>

      {isError && (
        <Text style={styles.error}>
          Unable to load your profile photo.
        </Text>
      )}

      {busy && (
        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color="#BE185D"
          />

          <Text style={styles.loadingText}>
            {uploadMutation.isPending
              ? "Saving photo..."
              : "Please wait..."}
          </Text>
        </View>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.button,
            busy && styles.disabled,
          ]}
          onPress={() => handlePhoto("gallery")}
          disabled={busy}
        >
          <Text style={styles.buttonText}>
            Choose Photo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.cameraButton,
            busy && styles.disabled,
          ]}
          onPress={() => handlePhoto("camera")}
          disabled={busy}
        >
          <Text style={styles.cameraText}>
            Take Photo
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={busy}
      >
        <Text style={styles.logoutText}>
          Log Out
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FDF2F8",
    alignItems: "center",
    padding: 24,
    paddingTop: 35,
  },

  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
    borderColor: "#EC4899",
    marginBottom: 18,
  },

  avatarPlaceholder: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#FCE7F3",
    borderWidth: 2,
    borderColor: "#EC4899",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  avatarText: {
    color: "#9D174D",
    fontSize: 14,
    fontWeight: "600",
  },

  email: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#831843",
    textAlign: "center",
    marginBottom: 6,
  },

  summary: {
    fontSize: 13,
    color: "#777777",
    marginBottom: 24,
  },

  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },

  button: {
    flex: 1,
    backgroundColor: "#BE185D",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },

  cameraButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BE185D",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  cameraText: {
    color: "#BE185D",
    fontWeight: "bold",
    fontSize: 14,
  },

  logoutButton: {
    width: "100%",
    padding: 14,
    alignItems: "center",
    marginTop: 25,
  },

  logoutText: {
    color: "#DC2626",
    fontWeight: "bold",
    fontSize: 15,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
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
    fontSize: 13,
    marginBottom: 15,
    textAlign: "center",
  },
});