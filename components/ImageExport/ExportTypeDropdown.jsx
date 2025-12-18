// components/ExportTypeDropdown.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function ExportTypeDropdown({
  showDropdown,
  setShowDropdown,
  exportType,
  setExportType,
}) {
  if (!showDropdown) return null;

  return (
    <View className="mx-4 mb-4 bg-white rounded-2xl shadow-lg border border-gray-100">
      <TouchableOpacity
        onPress={() => {
          setExportType("long");
          setShowDropdown(false);
        }}
        className="px-6 py-4 border-b border-gray-100"
      >
        <Text className="text-gray-900 font-medium">Export as long image</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setExportType("pages");
          setShowDropdown(false);
        }}
        className="px-6 py-4"
      >
        <Text className="text-gray-900 font-medium">
          Export as images page by page
        </Text>
      </TouchableOpacity>
    </View>
  );
}
