// components/PDFEditorHeader.jsx
import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function PDFEditorHeader({
  safeCurrentPage,
  totalPages,
  onClose,
  onSave,
  isSaving,
  isConverting,
}) {
  return (
    <View className="flex-row items-center justify-between px-4">
      <TouchableOpacity
        onPress={onClose}
        accessibilityLabel="Close editor"
        className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
      >
        <MaterialIcons name="close" size={22} color="#fff" />
      </TouchableOpacity>

      <View className="items-center">
        <Text className="text-lg font-bold text-gray-900">PDF Editor</Text>
        <Text className="text-gray-500">
          Page {safeCurrentPage} of {totalPages}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onSave}
        disabled={isSaving || isConverting}
        accessibilityLabel="Save changes"
        className="w-10 h-10 rounded-full bg-green-500 items-center justify-center"
      >
        {isSaving || isConverting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <MaterialIcons name="check" size={22} color="#fff" />
        )}
      </TouchableOpacity>
    </View>
  );
}
