import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";


export default function PDFViewerHeader({
  navigation,
  doc,
  safeCurrentPage,
  totalPages,
  localPdf,
}) {
  const { theme } = useContext(AppContext);

  return (
    <View>
      <View className="pt-10" />

      <View className="flex-row items-center justify-between px-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
        >
          <MaterialIcons name="close" size={22} color="#fff" />
        </TouchableOpacity>

        <View className="items-center">
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            className="text-lg font-bold"
            style={{ color: theme.text, maxWidth: 220 }}
          >
            {(doc?.name || "PDF Viewer").length > 26
              ? doc.name.slice(0, 26) + "..."
              : doc?.name || "PDF Viewer"}
          </Text>

          <Text className="text-gray-500">
            Page {safeCurrentPage} of {totalPages}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate("PDFEdit", {
              doc: doc,
              fileUrl: localPdf,
            });
          }}
          className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center"
        >
          <MaterialIcons name="edit" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
