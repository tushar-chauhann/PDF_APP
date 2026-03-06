// components/GeneratingLoader.jsx
import React from "react";
import { View, Text, ActivityIndicator } from "react-native";

export default function GeneratingLoader() {
  return (
    <View className="flex-1 items-center justify-center py-20">
      <ActivityIndicator size="large" color="#007AFF" />
      <Text className="text-gray-500 mt-4">
        Generating images with signatures...
      </Text>
    </View>
  );
}
