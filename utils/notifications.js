import messaging from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { navigate } from "./navigationRef";
import { addNotification } from "./notificationStorage";

export const initNotifications = async () => {
  console.log("🔔 Initializing notifications...");

  try {
    await messaging().requestPermission();
    const token = await messaging().getToken();
    console.log("📱 FCM Token:", token);

    // =============================
    // FOREGROUND MESSAGE HANDLER
    // =============================
    messaging().onMessage(async (remoteMessage) => {
      console.log("📩 Foreground:", remoteMessage);

      const { title, body } = remoteMessage.notification || {};
      const { documentId, type } = remoteMessage.data || {};

      // Save to local storage
      await addNotification({ title, body, documentId, type });

      // Show Expo local notification popup
      Notifications.scheduleNotificationAsync({
        content: { title, body },
        trigger: null,
      });
    });

    // =============================
    // BACKGROUND MESSAGE HANDLER
    // =============================
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      const { title, body } = remoteMessage.notification || {};
      const { documentId, type } = remoteMessage.data || {};

      console.log("📩 Background:", remoteMessage);

      await addNotification({ title, body, documentId, type });
    });

    // =============================
    // APP OPENED FROM BACKGROUND (TAP)
    // =============================
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("📩 Opened from background:", remoteMessage);

      const docId = remoteMessage?.data?.documentId;
      if (docId)
        navigate("DocumentDetail", { doc: { id: docId } });
    });

    // =============================
    // APP OPENED FROM KILLED STATE
    // =============================
    const initialMessage = await messaging().getInitialNotification();
    if (initialMessage) {
      console.log("📩 Opened from killed:", initialMessage);

      const docId = initialMessage?.data?.documentId;
      if (docId)
        setTimeout(() => {
          navigate("DocumentDetail", { doc: { id: docId } });
        }, 600);
    }

    console.log("✅ Notification listeners ready");
  } catch (err) {
    console.log("❌ Notification Setup Error:", err);
  }
};
