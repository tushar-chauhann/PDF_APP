// components/PDFErrorRetry.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function PDFErrorRetry({ onRetry }) {
  return (
    <View className="flex-1 justify-center items-center p-5">
      <MaterialIcons name="error-outline" size={64} color="#ccc" />
      <Text className="text-lg font-bold mb-2 text-center">
        Unable to load PDF
      </Text>

      <TouchableOpacity
        onPress={onRetry}
        className="bg-blue-600 py-3 px-6 rounded mb-3"
      >
        <Text className="text-white font-bold">Retry</Text>
      </TouchableOpacity>
    </View>
  );
}
