// components/SuccessNotificationBanner.jsx
import React from "react";
import { View, Text, Animated } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function SuccessNotificationBanner({
  showNotification,
  slideAnim,
  signaturesApplied,
}) {
  if (!showNotification) return null;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 0,
        left: 20,
        right: 20,
        marginTop: 40,
        backgroundColor: "#22c55e",
        borderRadius: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 5,
        transform: [{ translateY: slideAnim }],
        zIndex: 999,
      }}
    >
      <View className="flex-row items-center">
        <MaterialIcons name="verified" size={22} color="white" />
        <Text className="text-white font-semibold ml-2">
          {signaturesApplied} signature
          {signaturesApplied > 1 ? "s" : ""} applied
        </Text>
      </View>

      <Text className="text-white mt-1">
        Images will include all applied signatures and stamps
      </Text>
    </Animated.View>
  );
}
