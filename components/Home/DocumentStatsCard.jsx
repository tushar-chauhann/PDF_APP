import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentStatsCard({
  icon,
  customIcon,
  title,
  count,
  subtitle,
  onPress,
  theme,
  style, // Add style prop for dynamic width
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="border rounded-2xl p-4 shadow-md"
      style={[
        {
          backgroundColor: theme.text === "#000000" ? "#FFFFFF" : "#1C1C1E", // Better depth in dark mode
          borderColor: theme.text === "#000000" ? theme.border : "#2C2C2E",
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
        },
        style,
      ]}
      activeOpacity={0.8}
    >
      {/* Icon + Title Row */}
      <View className="flex-row items-center mb-2">
        <View
          className="w-12 h-12 rounded-xl items-center justify-center"
          style={{ backgroundColor: "#FFFFFF" }}
        >
          {customIcon ? (
            <Image
              source={customIcon}
              style={{ width: 36, height: 36 }}
              resizeMode="contain"
            />
          ) : (
            <MaterialIcons name={icon} size={26} color="#2F364F" />
          )}
        </View>

        <Text
          style={{ color: theme.text }}
          className="text-[14px] font-medium ml-3 flex-1 leading-4"
          numberOfLines={2}
        >
          {title.replace(" ", "\n")}
        </Text>
      </View>

      {/* Count */}
      <Text
        className="text-[24px] font-bold mb-1"
        style={{ color: theme.text }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {count}
      </Text>

      {/* Subtitle */}
      {subtitle && (
        <Text
          className="text-[10px]"
          style={{ color: theme.subtext || "#666" }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );
}
