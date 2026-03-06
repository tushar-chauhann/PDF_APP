// components/ExportActionBar.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export default function ExportActionBar({
  handleShare,
  handleSaveToDevice,
  isProcessing,
  isGenerating,
}) {
  return (
    <View className="flex-row justify-around px-4 py-4 border-t border-gray-200">
      <TouchableOpacity
        onPress={handleShare}
        disabled={isProcessing || isGenerating}
        className={`px-6 py-3 rounded-2xl ${
          isProcessing || isGenerating ? "bg-blue-300" : "bg-blue-500"
        }`}
      >
        <Text className="text-white font-semibold">
          {isProcessing ? "Processing..." : "Share"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleSaveToDevice}
        disabled={isProcessing || isGenerating}
        className={`px-6 py-3 rounded-2xl ${
          isProcessing || isGenerating ? "bg-green-300" : "bg-green-500"
        }`}
      >
        <Text className="text-white font-semibold">
          {isProcessing ? "Saving..." : "Save to Device"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
