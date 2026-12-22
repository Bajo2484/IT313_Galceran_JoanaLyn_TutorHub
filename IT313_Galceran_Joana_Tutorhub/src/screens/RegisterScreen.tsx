
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../RootNavigator";
import { useAuth } from "../context/AuthContext";

type NavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

export default function RegisterScreen() {
  const navigation = useNavigation<NavigationProp>();

  const { signUpUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing fields", "Please complete all fields.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Invalid password",
        "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password mismatch",
        "Your passwords do not match."
      );
      return;
    }

    try {
      setLoading(true);

      await signUpUser(email.trim(), password);

      Alert.alert(
        "Registration successful",
        "Your account has been created. You may need to confirm your email before logging in.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Login"),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Registration Failed",
        error instanceof Error
          ? error.message
          : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Image
          source={require("../../assets/tutorhub-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.brandName}>TutorHub</Text>

        <Text style={styles.tagline}>
          Learn together. Grow together.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.subtitle}>
          Join TutorHub and start your learning journey.
        </Text>

        {/* Email */}
        <Text style={styles.inputLabel}>Email Address</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputIcon}>✉</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#B09AA5"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Password */}
        <Text style={styles.inputLabel}>Password</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputIcon}>♙</Text>

          <TextInput
            style={styles.input}
            placeholder="Create a password"
            placeholderTextColor="#B09AA5"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeText}>
              {showPassword ? "Hide" : "Show"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
        <Text style={styles.inputLabel}>Confirm Password</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.inputIcon}>♙</Text>

          <TextInput
            style={styles.input}
            placeholder="Confirm your password"
            placeholderTextColor="#B09AA5"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
          />

          <TouchableOpacity
            onPress={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
            style={styles.eyeButton}
          >
            <Text style={styles.eyeText}>
              {showConfirmPassword ? "Hide" : "Show"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.passwordHint}>
          Password must contain at least 6 characters.
        </Text>

        {/* Register Button */}
        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.buttonDisabled,
          ]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Create Account →
            </Text>
          )}
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginPrompt}>
            Already have an account?
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("Login")}
            disabled={loading}
          >
            <Text style={styles.loginText}> Login</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.footer}>
        © TutorHub. Your learning journey starts here.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FDF2F8",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 35,
  },

  header: {
    alignItems: "center",
    marginBottom: 25,
  },

  logo: {
    width: 90,
    height: 90,
    marginBottom: 5,
  },

  brandName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#BE185D",
    letterSpacing: 0.5,
  },

  tagline: {
    fontSize: 13,
    color: "#A17B8C",
    marginTop: 5,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 23,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    shadowColor: "#831843",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#831843",
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 13,
    color: "#A17B8C",
    lineHeight: 20,
    marginBottom: 24,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#831843",
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8FB",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 18,
    minHeight: 51,
  },

  inputIcon: {
    color: "#BE185D",
    fontSize: 17,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "#831843",
    paddingVertical: 13,
  },

  eyeButton: {
    paddingLeft: 8,
    paddingVertical: 8,
  },

  eyeText: {
    color: "#BE185D",
    fontSize: 12,
    fontWeight: "700",
  },

  passwordHint: {
    color: "#A17B8C",
    fontSize: 11,
    marginTop: -8,
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#BE185D",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
    flexWrap: "wrap",
  },

  loginPrompt: {
    color: "#A17B8C",
    fontSize: 13,
  },

  loginText: {
    color: "#BE185D",
    fontSize: 13,
    fontWeight: "800",
  },

  footer: {
    textAlign: "center",
    color: "#B99BAA",
    fontSize: 11,
    marginTop: 24,
  },
});
