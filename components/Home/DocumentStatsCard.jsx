import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentStatsCard({
  icon,
  title,
  count,
  onPress,
  theme,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="w-[48%] flex-row items-center border rounded-2xl p-4 mb-4 shadow-md"
      style={{
        backgroundColor: theme.card,
        borderColor: theme.border,
      }}
      activeOpacity={0.8}
    >
      <View className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
        <MaterialIcons name={icon} size={26} color="#2F364F" />
      </View>

      <View className="ml-3 flex-1">
        <Text
          style={{ color: theme.text }}
          className="text-[12px] font-medium"
        >
          {title}
        </Text>

        <Text
          className="text-[18px] font-bold mt-[2px]"
          style={{ color: theme.text }}
        >
          {count}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
