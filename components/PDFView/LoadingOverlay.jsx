// components/LoadingOverlay.jsx
import React from "react";
import { View, ActivityIndicator } from "react-native";

export default function LoadingOverlay() {
  return (
    <View className="absolute top-1/2 left-1/2 -ml-6 -mt-6 z-50">
      <ActivityIndicator size="large" color="#2563eb" />
    </View>
  );
}
