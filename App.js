import React, { useState, createContext, useEffect } from "react";
import {
  useColorScheme,
  PermissionsAndroid,
  Platform,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AppNavigator from "./navigation/AppNavigator.jsx";
import "./global.css";
import axios from "axios";
import { BASE_URL, DOCS_URL } from "./config";
import { updateFcmToken } from "./utils/api";
import { lightTheme, darkTheme } from "./theme";
import messaging from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { navigationRef } from "./utils/navigationRef";
import { initNotifications } from "./notificationSetup";
import { useFonts } from "expo-font";
import { ProzaLibre_400Regular, ProzaLibre_600SemiBold } from "@expo-google-fonts/proza-libre";

//  using your storage system
import { getUserData, saveUserData } from "./utils/localStorage";

//Redux
import { Provider } from "react-redux";
import store from "./store/store";

import { AppContext } from "./context/AppContext.js";
import Sidebar from "./components/Sidebar.jsx";


export default function App() {
  const scheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(false);
  const [theme, setTheme] = useState(lightTheme);
  const [docs, setDocs] = useState([]); // Re-added to fix ReferenceError
  const [starred, setStarred] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false); // 🍔 Global Sidebar State

  // Load Proza Libre fonts
  const [fontsLoaded] = useFonts({
    "ProzaLibre-Regular": ProzaLibre_400Regular,
    "ProzaLibre-SemiBold": ProzaLibre_600SemiBold,
  });

  // Load theme from FileSystem (userdata.json)
  useEffect(() => {
    (async () => {
      const user = await getUserData();
      if (user?.darkMode !== undefined) {
        setDarkMode(user.darkMode);
      } else {
        // first time → follow system theme
        setDarkMode(scheme === "dark");
        await saveUserData({ darkMode: scheme === "dark" });
      }
    })();
  }, []);

  // save theme whenever changed
  useEffect(() => {
    saveUserData({ darkMode });
  }, [darkMode]);

  //apply theme
  useEffect(() => {
    setTheme(darkMode ? darkTheme : lightTheme);
  }, [darkMode]);

  // notification permission
  useEffect(() => {
    if (Platform.OS === "android" && Platform.Version >= 33) {
      PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
    }
  }, []);

  // Android channel
  useEffect(() => {
    (async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "Default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
          });
        }
      } catch (err) {
        console.log("Channel error:", err);
      }
    })();
  }, []);

  //      Firebase token
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const token = await messaging().getToken();
        console.log("     FCM TOKEN:", token);
        if (token) {
          await updateFcmToken(token);
        }
      } catch (err) {
        console.warn("FCM Token fetch failed (likely SERVICE_NOT_AVAILABLE):", err);
      }
    };
    fetchToken();
  }, []);

  // Local notifications init
  useEffect(() => {
    initNotifications();
  }, []);

  // fetch docs - MOVED TO HomeScreen / useDocuments hook to handle Auth
  // useEffect(() => { ... })

  //wait for fonts to load
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <AppContext.Provider
          value={{
            darkMode,
            setDarkMode,
            theme,
            docs,
            setDocs,
            starred,
            setStarred,
            sidebarOpen,
            setSidebarOpen,
          }}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style={darkMode ? "light" : "dark"} />
              <View style={{ flex: 1 }}>
                <AppNavigator />
                {/* Global Sidebar Overlay */}
                <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
              </View>
            </NavigationContainer>
          </GestureHandlerRootView>
        </AppContext.Provider>
      </Provider>
    </SafeAreaProvider>
  );
}
