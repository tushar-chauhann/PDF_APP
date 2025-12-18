import React, { useState, createContext, useEffect } from "react";
import {
  useColorScheme,
  PermissionsAndroid,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AppNavigator from "./navigation/AppNavigator.jsx";
import "./global.css";
import axios from "axios";
import { BASE_URL, DOCS_URL } from "./config";
import { lightTheme, darkTheme } from "./theme";
import messaging from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { navigationRef } from "./utils/navigationRef";
import { initNotifications } from "./notificationSetup";

// ⭐ using your storage system
import { getUserData, saveUserData } from "./utils/localStorage";

// ⭐ Redux
import { Provider } from "react-redux";
import store from "./store/store";

import { AppContext } from "./context/AppContext.js";


export default function App() {
  const scheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(false);
  const [theme, setTheme] = useState(lightTheme);
  const [docs, setDocs] = useState([]);
  const [starred, setStarred] = useState({});
  const [ready, setReady] = useState(false); // ⭐ prevent flicker

  // ⭐ Load theme from FileSystem (userdata.json)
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
      setReady(true);
    })();
  }, []);

  // ⭐ save theme whenever changed
  useEffect(() => {
    saveUserData({ darkMode });
  }, [darkMode]);

  // ⭐ apply theme
  useEffect(() => {
    setTheme(darkMode ? darkTheme : lightTheme);
  }, [darkMode]);

  // 🔔 notification permission
  useEffect(() => {
    if (Platform.OS === "android" && Platform.Version >= 33) {
      PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      ); 
    }
  }, []);

  // 🔔 Android channel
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

  // 🔥 Firebase token
  useEffect(() => {
    messaging()
      .getToken()
      .then((token) => console.log("🔥 FCM TOKEN:", token))
      .catch((err) => console.log("FCM error:", err));
  }, []);

  // 🧿 Local notifications init
  useEffect(() => {
    initNotifications();
  }, []);

  // 📄 fetch docs
  useEffect(() => {
    axios
      .get(DOCS_URL)
      .then((res) => {
        const mapped = res.data.map((d) => ({
          id: String(d.id),
          name: d.fileName || "Unnamed Document",
          fileName: d.fileName,
          filePath: d.filePath,
          uri: d.filePath?.startsWith("http")
            ? d.filePath
            : `${BASE_URL}${d.filePath.startsWith("/") ? "" : "/"}${d.filePath}`,
          size: d.size ?? 0,
          addedAt: d.uploadedAt ? Date.parse(d.uploadedAt) : Date.now(),
          status: (d.status || "draft").toLowerCase(),
        }));

        setDocs(mapped);
      })
      .catch((err) => console.error("DOC ERROR:", err));
  }, []);

  // ⭐ wait for theme load to avoid flicker
  if (!ready) return null;

  return (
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
        }}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationContainer ref={navigationRef}>
            <StatusBar style={darkMode ? "light" : "dark"} />
            <AppNavigator />
          </NavigationContainer>
        </GestureHandlerRootView>
      </AppContext.Provider>
    </Provider>
  );
}
