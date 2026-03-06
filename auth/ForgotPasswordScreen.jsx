import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import CustomAlert from "../components/CustomAlert";
import SafeScreen from "../components/SafeScreen";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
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

  const handleSendOtp = async () => {
    if (!email) return showCustomAlert("Error", "Please enter your email");

    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/forgot-password`,
        { email }
      );

      showCustomAlert(
        "Success",
        response.data.message || "OTP sent successfully",
        () => navigation.navigate("OTP", { email, isReset: true })
      );
    } catch (err) {
      console.error("Forgot Password Error:", err);

      const backendMessage =
        err?.response?.data?.message || err?.message || "Something went wrong";

      showCustomAlert("Error", backendMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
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
              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Email address"
                  placeholderTextColor="#A1A1AA"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
              </View>

              <TouchableOpacity
                style={[styles.sendButton, loading && { opacity: 0.7 }]}
                onPress={handleSendOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#2F364F" />
                ) : (
                  <Text style={styles.sendText}>Send OTP</Text>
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
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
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
    marginBottom: 30,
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
  inputContainer: {
    backgroundColor: "#2F364F",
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
  },
  sendButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingVertical: 14,
    marginTop: 30,
  },
  sendText: {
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
