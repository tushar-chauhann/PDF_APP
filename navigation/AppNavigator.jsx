import React from "react";
import { Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";

// Screens
import PDFEditScreen from "../screens/PDFEditScreen";
import ImageExportScreen from "../screens/ImageExportScreen";
import PageSelectionScreen from "../screens/PageSelectionScreen";
import HomeScreen from "../screens/HomeScreen";
import FilesScreen from "../screens/FilesScreen";
import StarredScreen from "../screens/StarredScreen";
import PDFViewerScreen from "../screens/PDFViewerScreen";
import SearchScreen from "../screens/SearchScreen";
import HistoryScreen from "../screens/HistoryScreen";
import PolicyScreen from "../screens/PolicyScreen";
import OTPScreen from "../auth/OTPScreen";
import LoginScreen from "../auth/LoginScreen";
import SignupScreen from "../auth/SignUpScreen";
import ForgotPasswordScreen from "../auth/ForgotPasswordScreen";
import ResetPasswordScreen from "../auth/ResetPasswordScreen";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProfileScreen from "../screens/ProfileScreen";
// import EditProfileScreen from "../screens/EditProfileScreen";
import SendPDFScreen from "../screens/SendPDFScreen";
import DocumentDetailScreen from "../screens/DocumentDetailScreen";
import NotificationScreen from "../screens/NotificationScreen";



// import PNG icons
import homeIcon from "../assets/home.png";
import documentIcon from "../assets/document.png";
import requestIcon from "../assets/request.png";
import templateIcon from "../assets/template.png";

// import DashboardScreen from "../screens/DashboardScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ✅ Bottom Tabs with Apple-style design
function TabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#FFFFFF", // Active: Pure white
        tabBarInactiveTintColor: "#9BA3B5", // Inactive: soft gray
        tabBarStyle: {
          position: "absolute",
          bottom: insets.bottom + 10,
          left: 20,
          right: 20,
          height: 70,
          backgroundColor: "#2F364F", // Deep navy blue
          borderRadius: 40,
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.25,
          shadowOffset: { width: 0, height: 3 },
          shadowRadius: 8,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          marginTop: 2,
          fontWeight: "600",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={homeIcon}
              style={{
                width: 22,
                height: 22,
                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      <Tab.Screen
        name="Documents"
        component={FilesScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={documentIcon}
              style={{
                width: 22,
                height: 22,
                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      <Tab.Screen
        name="Requests"
        component={StarredScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={requestIcon}
              style={{
                width: 22,
                height: 22,
                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      <Tab.Screen
        name="Notifications"
        component={NotificationScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <MaterialIcons
              name="notifications"
              size={22}
              color={focused ? "#FFFFFF" : "#9BA3B5"}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="person" size={22} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      {/* <Stack.Screen name="Dashboard" component={DashboardScreen} /> */}
      <Stack.Screen name="Tabs" component={TabNavigator} />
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
      <Stack.Screen name= "History" component={HistoryScreen}/>
      <Stack.Screen name="Profile" component={ProfileScreen} />
      {/* <Stack.Screen name="EditProfile" component={EditProfileScreen} /> */}
      <Stack.Screen name="SendPDF" component={SendPDFScreen} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />


    </Stack.Navigator>
  );
}
