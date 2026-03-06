// notificationSetup.js  (REPLACE ENTIRE FILE)
import * as Notifications from "expo-notifications";
import messaging from "@react-native-firebase/messaging";
import { Platform } from "react-native";
import { navigationRef } from "./utils/navigationRef";
import { BASE_URL } from "./config";
import { getUserData } from "./utils/localStorage";
import { addNotification } from "./utils/notificationStorage"; // saves to FileSystem

console.log("notificationSetup.js loaded");

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldShowBadge: false,
    shouldPlaySound: true,
  }),
});

let listenersRegistered = false; //         prevents multiple listeners

export async function initNotifications() {
  console.log("INIT NOTIFICATIONS STARTED");

  try {
    //         If listeners already registered → skip to prevent duplicates
    if (listenersRegistered) {
      console.log("    SKIPPED — Notification listeners already attached");
      return;
    }
    listenersRegistered = true;

    // Request permissions via Expo
    const { status } = await Notifications.requestPermissionsAsync();
    console.log("NOTIFICATION PERMISSION STATUS:", status);

    if (status !== "granted") {
      console.log("NOTIFICATION PERMISSION NOT GRANTED");
      return;
    }

    // Ensure Android channel exists
    if (Platform.OS === "android") {
      try {
        await Notifications.setNotificationChannelAsync("default", {
          name: "Default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      } catch (e) {
        console.log("Channel create error:", e);
      }
    }

    // Firebase permission
    await messaging().requestPermission();

    // FCM token
    const token = await messaging().getToken();
    console.log(" FCM Token (notificationSetup):", token);

    // -------------------------------------------
    //         FOREGROUND MESSAGE HANDLER
    // -------------------------------------------
    messaging().onMessage(async (remoteMessage) => {
      console.log("FOREGROUND FCM MESSAGE:", remoteMessage);

      const title = remoteMessage.notification?.title || "Notification";
      const body = remoteMessage.notification?.body || "";
      const data = remoteMessage.data || {};

      // Save to FileSystem
      try {
        await addNotification({
          title,
          body,
          documentId: data.documentId,
          type: data.type,
        });
        console.log("Saved notification to FileSystem (foreground).");
      } catch (e) {
        console.log("Error saving notification (foreground):", e);
      }

      // Show popup in foreground
      try {
        await Notifications.scheduleNotificationAsync({
          content: { title, body, data },
          trigger: null,
        });
      } catch (e) {
        console.log("Error scheduling local notification:", e);
      }
    });

    // -------------------------------------------
    //         BACKGROUND MESSAGE HANDLER
    // -------------------------------------------
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log("BACKGROUND FCM MESSAGE:", remoteMessage);

      const title = remoteMessage.notification?.title || "Notification";
      const body = remoteMessage.notification?.body || "";
      const data = remoteMessage.data || {};

      try {
        await addNotification({
          title,
          body,
          documentId: data.documentId,
          type: data.type,
        });
        console.log("Saved notification to FileSystem (background).");
      } catch (e) {
        console.log("Error saving notification (background):", e);
      }
    });

    // -------------------------------------------
    //         When user taps notification (app in background)
    // -------------------------------------------
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("onNotificationOpenedApp:", remoteMessage);
      const docId = remoteMessage?.data?.documentId;

      if (docId && navigationRef.isReady()) {
        navigationRef.navigate("DocumentDetail", { doc: { id: docId } });
      }
    });

    // -------------------------------------------
    //         Cold start via notification tap
    // -------------------------------------------
    const initialMsg = await messaging().getInitialNotification();
    if (initialMsg) {
      console.log("  getInitialNotification (cold start):", initialMsg);
      const docId = initialMsg?.data?.documentId;

      if (docId) {
        const doc = await fetchDocumentWithLogs(docId);

        if (navigationRef.isReady()) {
          navigationRef.navigate("DocumentDetail", { doc });
        } else {
          setTimeout(() => {
            if (navigationRef.isReady()) {
              navigationRef.navigate("DocumentDetail", { doc });
            }
          }, 600);
        }
      }
    }

    // -------------------------------------------
    //         Local Expo notifications tap handler
    // -------------------------------------------
    Notifications.addNotificationResponseReceivedListener(async (response) => {
      const data = response.notification.request.content.data || {};
      console.log("Notification tapped (Expo local):", data);

      if (!data?.documentId) return;

      const doc = await fetchDocumentWithLogs(data.documentId);
      if (navigationRef.isReady()) {
        navigationRef.navigate("DocumentDetail", { doc });
      }
    });

    // -------------------------------------------
    //         Token Refresh Listener
    // -------------------------------------------
    messaging().onTokenRefresh(async (newToken) => {
      console.log("FCM Token Refreshed:", newToken);
      const { updateFcmToken } = require("./utils/api"); // dynamic import to avoid potential cycles if api loads this
      await updateFcmToken(newToken);
    });

    console.log("  Notification listeners registered successfully");
  } catch (err) {
    console.log("initNotifications error:", err);
  }
}


/* helper: fetch document using stored token - optional */
async function fetchDocumentWithLogs(docId) {
  try {
    console.log("========== FETCH DOCUMENT DEBUG START ==========");
    const user = await getUserData();
    console.log("USER FROM STORAGE:", user);
    const token = user?.token;
    console.log("TOKEN SENT TO API:", token);
    const url = `${BASE_URL}/api/documents/${docId}`;
    console.log("DOCUMENT FETCH URL:", url);
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log("API RAW STATUS:", res.status);
    const json = await res.json();
    console.log("API RESPONSE JSON:", json);
    const document = json.document || json;
    console.log("FINAL DOCUMENT OBJECT PASSED TO SCREEN:", document);
    console.log("========== FETCH DOCUMENT DEBUG END ==========");
    return document;
  } catch (err) {
    console.log("FETCH ERROR:", err);
    return null;
  }
}
