import React, { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../../context/AppContext";

export default function DocumentDetailHeader({ onBack }) {
  const { theme } = useContext(AppContext);

  return (
    <View
      className="w-full flex-row items-center px-4 py-3 border-b"
      style={{ backgroundColor: theme.background, borderColor: theme.border }}
    >
      <TouchableOpacity onPress={onBack} className="p-2 rounded-full mr-3">
        <MaterialIcons name="arrow-back-ios" size={20} color={theme.text} />
      </TouchableOpacity>

      <Text className="text-lg font-semibold" style={{ color: theme.text }}>
        Document Details
      </Text>
    </View>
  );
}
