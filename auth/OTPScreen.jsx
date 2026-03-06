import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import CustomAlert from "../components/CustomAlert";
import SafeScreen from "../components/SafeScreen";

export default function OTPScreen({ navigation, route }) {
  const { email } = route.params || {};
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  const showCustomAlert = (title, message, onConfirm = () => { }) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) inputs.current[index + 1].focus();
  };

  const handleBackspace = (text, index) => {
    if (!text && index > 0) inputs.current[index - 1].focus();
  };

  const handleVerify = async () => {
    const otpValue = otp.join("");

    if (otpValue.length !== 6) {
      return showCustomAlert("Error", "Enter 6-digit OTP");
    }

    const isReset = route.params?.isReset;
    const isSignup = route.params?.isSignup;

    //      These must match backend routes exactly
    const url = isSignup
      ? `${API_BASE_URL}/api/auth/verify-signup`   // <-- Change to correct backend route
      : `${API_BASE_URL}/api/auth/verify-reset`;   // <-- Change to correct backend route

    try {
      setLoading(true);

      const res = await axios.post(url, { email, otp: otpValue });

      showCustomAlert("Success", res.data?.message || "OTP verified!", () => {
        if (isSignup) {
          navigation.replace("Login");
        } else if (isReset) {
          navigation.replace("ResetPassword", { email, otp: otpValue });
        }
      });

    } catch (err) {
      console.log("Verify error:", err);

      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Verification failed";

      showCustomAlert("Error", backendMessage);
    } finally {
      setLoading(false);
    }
  };


  const handleResend = async () => {
    if (!email) return showCustomAlert("Error", "Email not found");
    try {
      setResending(true);
      const res = await axios.post(`${API_BASE_URL}/api/auth/send-otp`, {
        email,
      });
      if (res.status === 200) {
        showCustomAlert("Success", "OTP resent successfully!");
      } else {
        showCustomAlert("Error", res.data.message || "Resend failed");
      }
    } catch (err) {
      showCustomAlert(
        "Error",
        err.response?.data?.error || "Something went wrong"
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, backgroundColor: "#FFFFFF" }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ maxWidth: 450, width: '100%', alignSelf: 'center' }}>
          <View style={styles.headerSection}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={24} color="black" />
            </TouchableOpacity>

            <View style={styles.headerContainer}>
              <Text style={styles.title}>Forgot your password?</Text>
              <Text style={styles.subtitle}>Don't worry! Enter your email/phone to reset it.</Text>
            </View>
          </View>

          <View style={styles.topSection}>
            <Image
              source={require("../assets/auth_illustration.png")}
              style={styles.image}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.bottomSection}>
          <View style={{ maxWidth: 450, width: '100%', alignSelf: 'center' }}>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(el) => (inputs.current[index] = el)}
                  value={digit}
                  onChangeText={(text) => handleChange(text, index)}
                  onKeyPress={({ nativeEvent }) =>
                    nativeEvent.key === "Backspace" && handleBackspace("", index)
                  }
                  maxLength={1}
                  keyboardType="number-pad"
                  style={styles.otpInput}
                />
              ))}
            </View>

            <TouchableOpacity onPress={handleResend} disabled={resending} style={styles.resendButton}>
              <Text style={styles.resendLink}>
                {resending ? "Resending..." : "Resend OTP"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.verifyButton, loading && { opacity: 0.7 }]}
              onPress={handleVerify}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#2F364F" />
              ) : (
                <Text style={styles.verifyText}>Send OTP</Text>
              )}
            </TouchableOpacity>

            <View style={styles.bottomLink}>
              <Text style={styles.bottomText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                <Text style={styles.signupText}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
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
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backBtn: {
    marginRight: 12,
    paddingTop: 12,
  },
  headerContainer: {
    flex: 1,
    maxWidth: 378,
  },
  topSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
  },
  subtitle: {
    color: "#666",
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
  },
  image: {
    width: 340,
    height: 340,
    marginTop: 20,
    marginBottom: 10,
  },
  bottomSection: {
    backgroundColor: "#2F364F",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 50,
    marginTop: "auto",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginBottom: 20,
  },
  otpInput: {
    width: 45,
    height: 50,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 18,
    color: "#FFF",
    fontWeight: "500",
    backgroundColor: "#2F364F",
  },
  resendButton: {
    alignItems: "center",
    marginBottom: 20,
  },
  resendLink: {
    color: "#E5E5EA",
    fontWeight: "600",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  verifyButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingVertical: 14,
    marginTop: 10,
  },
  verifyText: {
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
