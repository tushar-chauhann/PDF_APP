import React, { useState, useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TabNavigator from "./TabNavigator";
import { getUserData } from "../utils/localStorage";

// Screens
import SplashScreen from "../screens/SplashScreen";
import PDFEditScreen from "../screens/PDFEditScreen";
import ImageExportScreen from "../screens/ImageExportScreen";
import PageSelectionScreen from "../screens/PageSelectionScreen";
import PDFViewerScreen from "../screens/PDFViewerScreen";
import SearchScreen from "../screens/SearchScreen";
import HistoryScreen from "../screens/HistoryScreen";
import PolicyScreen from "../screens/PolicyScreen";
import OTPScreen from "../auth/OTPScreen";
import LoginScreen from "../auth/LoginScreen";
import SignupScreen from "../auth/SignUpScreen";
import ForgotPasswordScreen from "../auth/ForgotPasswordScreen";
import ResetPasswordScreen from "../auth/ResetPasswordScreen";
import ProfileScreen from "../screens/ProfileScreen";
import SendPDFScreen from "../screens/SendPDFScreen";
import DocumentDetailScreen from "../screens/DocumentDetailScreen";
import NotificationScreen from "../screens/NotificationScreen";
import StarredScreen from "../screens/StarredScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const user = await getUserData();
      setIsAuthenticated(!!user?.token);
    } catch (e) {
      console.log("Auth check error:", e);
    } finally {
      setTimeout(() => setIsLoading(false), 1500);
    }
  };

  if (isLoading) return <SplashScreen />;

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? "Main" : "Login"}
      screenOptions={{ headerShown: false }}
    >
      {/* ==================== AUTH SCREENS ==================== */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

      {/* ==================== MAIN APP ==================== */}
      <Stack.Screen
        name="Main"
        component={TabNavigator}
        options={{ gestureEnabled: false }}
      />
      {/* Alias for backward compatibility */}
      <Stack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ gestureEnabled: false }}
      />

      {/* ==================== OTHER SCREENS ==================== */}
      <Stack.Screen
        name="PDFViewer"
        component={PDFViewerScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="PDFEdit" component={PDFEditScreen} />
      <Stack.Screen name="ImageExport" component={ImageExportScreen} />
      <Stack.Screen name="PageSelection" component={PageSelectionScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Policy" component={PolicyScreen} />
      <Stack.Screen name="Starred" component={StarredScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="SendPDF" component={SendPDFScreen} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
    </Stack.Navigator>
  );
}
