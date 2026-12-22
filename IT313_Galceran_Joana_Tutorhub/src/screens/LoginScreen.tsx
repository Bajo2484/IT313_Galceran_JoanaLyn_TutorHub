
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import type { RootStackParamList } from "../RootNavigator";

export default function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { signInUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin() {
    if (loading) return;

    if (!email.trim() || !password) {
      Alert.alert(
        "Missing Fields",
        "Please enter your email and password."
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    try {
      setLoading(true);
      await signInUser(email.trim(), password);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error
            ? String(error.message)
            : "Please try again.";

      Alert.alert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandContainer}>
          <Image
            source={require("../../assets/tutorhub-logo.png")}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="TutorHub logo"
          />

          <Text style={styles.title}>TutorHub</Text>

          <Text style={styles.tagline}>
            Learn together. Grow together.
          </Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>Welcome Back!</Text>
            <Text style={styles.welcomeSubtitle}>
              Login to continue your learning journey.
            </Text>
          </View>

          <Text style={styles.label}>Email Address</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="mail-outline"
              size={20}
              color="#BE185D"
            />

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#B9A5AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
              accessibilityLabel="Email address"
            />
          </View>

          <Text style={styles.label}>Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="#BE185D"
            />

            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#B9A5AF"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              editable={!loading}
              accessibilityLabel="Password"
            />

            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() =>
                setShowPassword((previous) => !previous)
              }
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
              disabled={loading}
            >
              <Ionicons
                name={
                  showPassword
                    ? "eye-off-outline"
                    : "eye-outline"
                }
                size={21}
                color="#BE185D"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.loginButtonText}>
                  Logging in...
                </Text>
              </View>
            ) : (
              <View style={styles.loadingRow}>
                <Text style={styles.loginButtonText}>Login</Text>
                <Ionicons
                  name="arrow-forward"
                  size={19}
                  color="#FFFFFF"
                />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate("Register")}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.registerLink}> Register</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>
          Your learning community starts here.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF2F8",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 35,
  },

  brandContainer: {
    alignItems: "center",
    marginBottom: 24,
  },

  logo: {
    width: 108,
    height: 108,
    marginBottom: 8,
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#831843",
    letterSpacing: 0.5,
  },

  tagline: {
    fontSize: 13,
    color: "#A16C85",
    marginTop: 5,
  },

  formCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 23,
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },

  welcomeContainer: {
    marginBottom: 25,
  },

  welcomeTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#831843",
    marginBottom: 7,
  },

  welcomeSubtitle: {
    fontSize: 13,
    color: "#927C88",
    lineHeight: 19,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#831843",
    marginBottom: 9,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8FB",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 13,
    paddingHorizontal: 14,
    marginBottom: 19,
    minHeight: 53,
  },

  input: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 11,
    fontSize: 14,
    color: "#333333",
  },

  eyeButton: {
    padding: 6,
  },

  loginButton: {
    backgroundColor: "#BE185D",
    paddingVertical: 15,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 7,
    shadowColor: "#BE185D",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  registerContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },

  registerText: {
    fontSize: 13,
    color: "#c05490",
  },

  registerLink: {
    fontSize: 13,
    fontWeight: "800",
    color: "#881b48",
  },

  footer: {
    textAlign: "center",
    color: "#d4b4c4",
    fontSize: 11,
    marginTop: 24,
  },
});
