import React from "react";
import { View, Text } from "react-native";

export default function StatusBadge({ color, text }) {
  return (
    <View className={`px-3 py-1 rounded-xl ${color}`}>
      <Text className="font-semibold text-black text-xs">{text}</Text>
    </View>
  );
}
