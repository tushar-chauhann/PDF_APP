// components/ImageExportHeader.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function ImageExportHeader({
  navigation,
  exportType,
  setShowDropdown,
  showDropdown,
  navigateToPageSelection,
}) {
  return (
    <View className="flex-row items-center justify-between px-4 pb-4">
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        className="w-10 h-10 items-center justify-center"
      >
        <MaterialIcons name="arrow-back-ios" size={24} color="#007AFF" />
      </TouchableOpacity>

      <View className="flex-1 flex-row items-center justify-center">
        <TouchableOpacity
          onPress={() => setShowDropdown(!showDropdown)}
          className="flex-row items-center"
        >
          <Text className="text-lg font-semibold text-gray-900 mr-2">
            {exportType === "long"
              ? "Export as long image"
              : "Export as images page by page"}
          </Text>
          <MaterialIcons
            name={showDropdown ? "keyboard-arrow-up" : "keyboard-arrow-down"}
            size={24}
            color="#007AFF"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={navigateToPageSelection}
        className="w-10 h-10 items-center justify-center"
      >
        <MaterialIcons name="apps" size={24} color="#007AFF" />
      </TouchableOpacity>
    </View>
  );
}
