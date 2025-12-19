import messaging from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { navigate } from "./navigationRef";
import { addNotification } from "./notificationStorage";

export const initNotifications = async () => {

  try {
    await messaging().requestPermission();
    const token = await messaging().getToken();
    console.log(" FCM Token:", token);

    messaging().onMessage(async (remoteMessage) => {

      const { title, body } = remoteMessage.notification || {};
      const { documentId, type } = remoteMessage.data || {};

      await addNotification({ title, body, documentId, type });

      Notifications.scheduleNotificationAsync({
        content: { title, body },
        trigger: null,
      });
    });

    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      const { title, body } = remoteMessage.notification || {};
      const { documentId, type } = remoteMessage.data || {};


      await addNotification({ title, body, documentId, type });
    });

    messaging().onNotificationOpenedApp((remoteMessage) => {

      const docId = remoteMessage?.data?.documentId;
      if (docId) navigate("DocumentDetail", { doc: { id: docId } });
    });

    const initialMessage = await messaging().getInitialNotification();
    if (initialMessage) {
      console.log(" Opened from killed:", initialMessage);

      const docId = initialMessage?.data?.documentId;
      if (docId)
        setTimeout(() => {
          navigate("DocumentDetail", { doc: { id: docId } });
        }, 600);
    }

   
  } catch (err) {
    console.log(" Notification Setup Error:", err);
  }
};
