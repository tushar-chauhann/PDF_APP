import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import { saveUserData, getUserData } from "../utils/localStorage";
import messaging from "@react-native-firebase/messaging";
import CustomAlert from "../components/CustomAlert";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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

  // 🟢 Auto-login check
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const savedUser = await getUserData();
        if (savedUser?.token) {
          navigation.replace("Tabs");
        }
      } catch (e) {
        console.log("Error checking saved user:", e);
      }
    };
    checkLogin();
  }, []);

  // 🟢 Handle login
  const handleLogin = async () => {
    if (!email || !password) {
      showCustomAlert("Error", "Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      const fcmToken = await messaging().getToken();
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        email,
        password,
        fcmToken,
      });

      const token = res.data?.token;
      if (!token) throw new Error("No token returned from server");

      // ✅ Save to local JSON file
      await saveUserData({ email, token });

      showCustomAlert("Success", res.data.message || "Login successful", () =>
        navigation.replace("Tabs")
      );
    } catch (error) {
      console.error("Login Error:", error);

      const backendMessage =
        error?.response?.data?.message || "Something went wrong";

      showCustomAlert("Login Failed", backendMessage);
    } finally {
      setLoading(false);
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

        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>Login to your account</Text>

        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Email"
            placeholderTextColor="#A1A1AA"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#A1A1AA"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#A1A1AA"
              />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("ForgotPassword")}
          style={styles.forgotBtn}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.loginText}>Login to your Account</Text>
          )}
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
          <Text style={styles.bottomText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.signupText}>Sign up</Text>
          </TouchableOpacity>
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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backBtn: {
    position: "absolute",
    top: 60,
    left: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    textAlign: "center",
    color: "#000",
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    marginTop: 4,
    fontSize: 14,
  },
  inputContainer: {
    marginTop: 40,
    gap: 16,
  },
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
  passwordInput: {
    flex: 1,
    fontSize: 16,
    color: "#000",
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: 6,
  },
  forgotText: {
    color: "#8E8E93",
    fontSize: 13,
  },
  loginButton: {
    backgroundColor: "#2F364F",
    borderRadius: 30,
    paddingVertical: 14,
    marginTop: 28,
  },
  loginText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 30,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E5EA",
  },
  orText: {
    marginHorizontal: 8,
    color: "#8E8E93",
  },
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
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  googleText: {
    fontSize: 15,
    color: "#333",
  },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 36,
  },
  bottomText: {
    color: "#8E8E93",
    fontSize: 14,
  },
  signupText: {
    color: "#2F364F",
    fontWeight: "600",
    fontSize: 14,
  },
});
