import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function PdfListCard({ title, time, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-5 mx-4 p-4 rounded-2xl bg-white shadow-sm"
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
      }}
    >
      {/* PDF big preview area */}
      <View className="h-36 bg-gray-200 rounded-xl mb-4 items-center justify-center">
        <MaterialIcons name="picture-as-pdf" size={80} color="#d9534f" />
      </View>

      {/* Title */}
      <Text className="text-[15px] font-semibold mb-1">{title}</Text>

      {/* Subtitle */}
      <Text className="text-gray-500 text-[12px]">Draft Document</Text>

      {/* Footer row */}
      <Text className="text-gray-500 text-[12px] mt-2">
        Last modified: {time}
      </Text>
    </TouchableOpacity>
  );
}
