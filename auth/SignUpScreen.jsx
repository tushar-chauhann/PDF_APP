import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import CustomAlert from "../components/CustomAlert";
import SafeScreen from "../components/SafeScreen";



export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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



  const handleSignup = async () => {
    if (!email || !password || !confirmPassword) {
      return showCustomAlert("Error", "All fields are required");
    }

    if (password !== confirmPassword) {
      return showCustomAlert("Error", "Passwords do not match");
    }

    try {
      setLoading(true);

      const res = await axios.post(`${API_BASE_URL}/api/auth/signup`, {
        email,
        password,
      });

      const backendMessage =
        res.data?.message || "OTP sent to your email";

      showCustomAlert("Success", backendMessage, () => {
        navigation.navigate("OTP", { email, isSignup: true });
      });

    } catch (err) {
      console.log("Signup error:", err.response?.data || err.message);

      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Something went wrong";

      showCustomAlert("Error", backendMessage);
    } finally {
      setLoading(false);
    }
  };



  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={{ maxWidth: 450, width: '100%', alignSelf: 'center' }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={24} color="black" />
          </TouchableOpacity>

          <Text style={styles.title}>Let's Get Started!</Text>
          <Text style={styles.subtitle}>Create your new account</Text>

          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Name"
              placeholderTextColor="#A1A1AA"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              placeholder="Email Address"
              placeholderTextColor="#A1A1AA"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />

            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                placeholderTextColor="#A1A1AA"
                secureTextEntry={!showPassword}
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#A1A1AA"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Confirm Password"
                placeholderTextColor="#A1A1AA"
                secureTextEntry={!showConfirmPassword}
                style={styles.passwordInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#A1A1AA"
                />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.termsText}>
            By creating an account, you agree to our{" "}
            <Text style={styles.linkText}>Terms and Privacy Policy</Text>
          </Text>

          <TouchableOpacity
            style={[styles.createButton, loading && { opacity: 0.7 }]}
            onPress={handleSignup}
            disabled={loading}
          >
            <Text style={styles.createText}>
              {loading ? "Creating..." : "Create Account"}
            </Text>
          </TouchableOpacity>

          <View style={styles.orContainer}>
            <View style={styles.line} />
            <Text style={styles.orText}>or</Text>
            <View style={styles.line} />
          </View>

          <TouchableOpacity style={styles.googleButton}>
            <Image
              source={{
                uri: "https://img.icons8.com/color/48/000000/google-logo.png",
              }}
              style={styles.googleIcon}
            />
            <Text style={styles.googleText}>Sign in with Google</Text>
          </TouchableOpacity>

          <View style={styles.bottomContainer}>
            <Text style={styles.bottomText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.signinText}>Sign in</Text>
            </TouchableOpacity>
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
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 20, // Reduced from 60
    paddingBottom: 40,
  },
  backBtn: { marginBottom: 20, alignSelf: 'flex-start' },
  title: { fontSize: 26, fontWeight: "600", textAlign: "center", color: "#000" },
  subtitle: { textAlign: "center", color: "#666", marginTop: 4, fontSize: 14 },
  inputContainer: { marginTop: 40, gap: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#D1D1D6",
    borderRadius: 30,
    paddingHorizontal: 20,
    height: 50,
    fontSize: 16,
    color: "#000",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D1D6",
    borderRadius: 30,
    paddingHorizontal: 20,
    height: 50,
  },
  passwordInput: { flex: 1, fontSize: 16, color: "#000" },
  termsText: {
    textAlign: "center",
    color: "#666",
    fontSize: 13,
    marginTop: 16,
    lineHeight: 18,
  },
  linkText: { color: "#2F364F", fontWeight: "600" },
  createButton: {
    backgroundColor: "#2F364F",
    borderRadius: 30,
    paddingVertical: 14,
    marginTop: 28,
  },
  createText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  orContainer: { flexDirection: "row", alignItems: "center", marginTop: 30 },
  line: { flex: 1, height: 1, backgroundColor: "#E5E5EA" },
  orText: { marginHorizontal: 8, color: "#8E8E93" },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D1D1D6",
    borderRadius: 30,
    paddingVertical: 12,
    marginTop: 24,
  },
  googleIcon: { width: 20, height: 20, marginRight: 8 },
  googleText: { fontSize: 15, color: "#333" },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 36,
  },
  bottomText: { color: "#8E8E93", fontSize: 14 },
  signinText: { color: "#2F364F", fontWeight: "600", fontSize: 14 },
});
