import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import CustomAlert from "../components/CustomAlert";
import SafeScreen from "../components/SafeScreen";

export default function ResetPasswordScreen({ navigation, route }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  // 👇 email comes from previous screen (after OTP verification)
  const email = route.params?.email;
  const otp = route.params?.otp;

  const showCustomAlert = (title, message, onConfirm = () => { }) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      return showCustomAlert("Error", "Please fill in all fields");
    }

    if (newPassword !== confirmPassword) {
      return showCustomAlert("Error", "Passwords do not match");
    }

    try {
      setLoading(true);

      const res = await axios.post(`${API_BASE_URL}/api/auth/reset-password`, {
        email,
        otp,
        newPassword,
      });

      const backendMessage =
        res.data?.message || "Password reset successful";

      showCustomAlert("Success", backendMessage, () => {
        navigation.replace("Login");
      });

    } catch (error) {
      console.error("Reset Password Error:", error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Something went wrong";

      showCustomAlert("Error", backendMessage);
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <SafeScreen>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView contentContainerStyle={styles.scroll}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={24} color="black" />
            </TouchableOpacity>

            <View style={styles.topSection}>
              <Text style={styles.title}>Reset Password</Text>
              <Text style={styles.subtitle}>
                Create your new password below.
              </Text>
            </View>

            <View style={styles.bottomSection}>
              <TextInput
                placeholder="New Password"
                placeholderTextColor="#A1A1AA"
                value={newPassword}
                onChangeText={setNewPassword}
                style={styles.input}
                secureTextEntry
              />

              <TextInput
                placeholder="Confirm New Password"
                placeholderTextColor="#A1A1AA"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={styles.input}
                secureTextEntry
              />

              <TouchableOpacity
                style={styles.resetButton}
                onPress={handleResetPassword}
                disabled={loading}
              >
                <Text style={styles.resetText}>
                  {loading ? "Please wait..." : "Reset Password"}
                </Text>
              </TouchableOpacity>

              <View style={styles.bottomLink}>
                <Text style={styles.bottomText}>Back to </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.signupText}>Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeScreen>

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onCancel={() => setAlertVisible(false)}
        onOk={() => {
          setAlertVisible(false);
          alertConfirm();
        }}
        theme={{
          card: "#fff",
          text: "#000",
          subtext: "#777",
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scroll: {
    flexGrow: 1,
  },
  backBtn: {
    marginTop: 20,
    marginLeft: 24,
    alignSelf: 'flex-start',
    zIndex: 1,
  },
  topSection: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
  },
  subtitle: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 40,
  },
  bottomSection: {
    backgroundColor: "#2F364F",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 60,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 30,
    paddingHorizontal: 20,
    height: 50,
    fontSize: 16,
    color: "#FFF",
    backgroundColor: "#2F364F",
    marginBottom: 16,
  },
  resetButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingVertical: 14,
    marginTop: 10,
  },
  resetText: {
    color: "#2F364F",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  bottomLink: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 30,
  },
  bottomText: {
    color: "#E5E5EA",
    fontSize: 14,
  },
  signupText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
