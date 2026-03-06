// components/PDFPageDots.jsx
import React from "react";
import { View, Text } from "react-native";

export default function PDFPageDots({ dots, safeCurrentPage, totalPages }) {
  return (
    <View className="px-6 mt-4">
      <View className="flex-row items-center justify-center gap-2">
        {dots}
      </View>
      <Text className="text-center text-gray-500 mt-2">
        {safeCurrentPage} of {totalPages}
      </Text>
    </View>
  );
}
