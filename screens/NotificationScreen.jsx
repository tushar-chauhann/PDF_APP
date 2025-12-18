import React, { useEffect, useState, useContext } from "react";
import { View, Text, TouchableOpacity, ScrollView, StatusBar } from "react-native";
import { getNotifications, markAsRead } from "../utils/notificationStorage";
import { navigate } from "../utils/navigationRef";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function NotificationScreen() {
  const insets = useSafeAreaInsets();
  const { theme, darkMode } = useContext(AppContext);

  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    const data = await getNotifications();
    setNotifications(data);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const openNotification = async (item) => {
    await markAsRead(item.id);
    navigate("DocumentDetail", { doc: { id: item.documentId } });
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <Navbar title="Notifications" />

      <ScrollView style={{ paddingHorizontal: 16, marginTop: 12 }}>
        {notifications.length === 0 ? (
          <Text
            style={{
              textAlign: "center",
              marginTop: 40,
              fontSize: 15,
              color: theme.text,
            }}
          >
            No notifications yet
          </Text>
        ) : (
          notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => openNotification(item)}
              style={{
                marginBottom: 12,
                padding: 16,
                borderRadius: 14,
                backgroundColor: theme.card,
                borderColor: theme.border,
                borderWidth: 1,
              }}
            >
              <Text
                style={{
                  color: theme.text,
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                {item.title}
              </Text>

              <Text
                style={{
                  color: theme.text,
                  marginTop: 4,
                  fontSize: 14,
                }}
              >
                {item.body}
              </Text>

              <Text
                style={{
                  color: theme.text,
                  marginTop: 6,
                  fontSize: 11,
                }}
              >
                {new Date(item.timestamp).toLocaleString()}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
