// components/PDFActionBar.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function PDFActionBar({
  onAddSignature,
  onAddStamp,
  disabled,
}) {
  return (
    <View className="px-4 pb-6 pt-3">
      <View className="flex-row bg-gray-100 rounded-2xl p-3 justify-evenly">
        
        <TouchableOpacity
          className="items-center flex-1"
          onPress={onAddSignature}
          disabled={disabled}
        >
          <View className="w-12 h-12 rounded-full bg-white items-center justify-center mb-1 shadow">
            <MaterialIcons name="edit" size={22} color="#6b21a8" />
          </View>
          <Text className="text-gray-800 font-medium">Signature</Text>
        </TouchableOpacity>

        <View className="w-px bg-gray-200 mx-2" />

        <TouchableOpacity
          className="items-center flex-1"
          onPress={onAddStamp}
          disabled={disabled}
        >
          <View className="w-12 h-12 rounded-full bg-white items-center justify-center mb-1 shadow">
            <MaterialIcons name="image" size={22} color="#2563eb" />
          </View>
          <Text className="text-gray-800 font-medium">Stamp</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}
