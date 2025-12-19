import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentOwnerCard({ uploaderName }) {
  return (
    <View
      className="w-full bg-white rounded-xl px-3 py-3 mb-4"
      style={{ borderColor: "#E8E8EE", borderWidth: 1 }}
    > 
      <View className="flex-row items-center">
        <Image
          source={{ uri: "https://i.pravatar.cc/200" }}
          className="w-12 h-12 rounded-full"
        />

        <View className="ml-3 flex-1">
          <Text className="text-[16px] font-semibold">{uploaderName}</Text>
          <Text className="text-[12px] text-gray-500">Owner</Text>
        </View>

        <TouchableOpacity className="p-2">
          <MaterialIcons name="more-vert" size={20} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
