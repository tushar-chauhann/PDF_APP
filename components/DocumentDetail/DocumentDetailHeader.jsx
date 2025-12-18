import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentDetailHeader({ onBack }) {
  return (
    <View
      className="w-full flex-row items-center px-4 py-3 border-b"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E5E5EA" }}
    >
      <TouchableOpacity onPress={onBack} className="p-2 rounded-full mr-3">
        <MaterialIcons name="arrow-back-ios" size={20} color={"#007AFF"} />
      </TouchableOpacity>

      <Text className="text-lg font-semibold" style={{ color: "#000" }}>
        Document Details
      </Text>
    </View>
  );
}
