import {
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { TextInputProps } from "react-native";

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export default function FormField({
  label,
  error,
  style,
  ...inputProps
}: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        {...inputProps}
        placeholderTextColor="#999999"
        accessibilityLabel={label}
        style={[
          styles.input,
          style,
          error ? styles.inputError : undefined,
        ]}
      />

      {error ? (
        <Text
          style={styles.errorText}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#831843",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#333333",
  },

  inputError: {
    borderColor: "#DC2626",
    borderWidth: 1.5,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
});