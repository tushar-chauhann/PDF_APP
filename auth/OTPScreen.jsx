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
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import CustomAlert from "../components/CustomAlert";

const { width } = Dimensions.get("window");
const isSmallDevice = width < 370;

export default function OTPScreen({ navigation, route }) {
  const { email } = route.params || {};
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => {});

  const showCustomAlert = (title, message, onConfirm = () => {}) => {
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

    const url = isSignup
      ? `${API_BASE_URL}/api/auth/verify-signup`
      : `${API_BASE_URL}/api/auth/verify-reset`;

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
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>

        <Text style={styles.title}>OTP Verification</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to{"\n"}
          <Text style={{ fontWeight: "600" }}>{email}</Text>
        </Text>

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

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn’t receive code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resending}>
            <Text style={styles.resendLink}>
              {resending ? "Resending..." : "Resend"}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.verifyButton, loading && { opacity: 0.7 }]}
          onPress={handleVerify}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.verifyText}>Verify</Text>
          )}
        </TouchableOpacity>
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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 60,
    alignItems: "center",
  },
  backBtn: { position: "absolute", top: 60, left: 24 },
  title: {
    fontSize: 26,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    marginTop: 6,
    fontSize: 14,
    marginBottom: 40,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: isSmallDevice ? 10 : 14,
  },
  otpInput: {
    width: isSmallDevice ? 42 : 50,
    height: isSmallDevice ? 48 : 55,
    borderWidth: 1,
    borderColor: "#D1D1D6",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 20,
    color: "#000",
    fontWeight: "500",
  },
  resendContainer: { flexDirection: "row", marginTop: 28 },
  resendText: { color: "#8E8E93", fontSize: 14 },
  resendLink: { color: "#2F364F", fontWeight: "600", fontSize: 14 },
  verifyButton: {
    backgroundColor: "#2F364F",
    borderRadius: 30,
    paddingVertical: 14,
    width: "100%",
    marginTop: 40,
  },
  verifyText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
