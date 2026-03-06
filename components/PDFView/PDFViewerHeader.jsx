// components/PDFViewerHeader.jsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function PDFViewerHeader({
  navigation,
  doc,
  safeCurrentPage,
  totalPages,
  localPdf,
  theme = {},
}) {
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
          <Text className="text-lg font-bold" style={{ color: theme.text }}>
            {doc.fileName?.length > 20
              ? doc.fileName.slice(0, 20) + "..."
              : doc.fileName || "PDF Viewer"}
          </Text>
          <Text style={{ color: theme.subtext }}>
            Page {safeCurrentPage} of {totalPages}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate("PDFEdit", {
              doc: doc,
              fileUrl: localPdf,
              onSigned: (signatures) =>
                completeDocument(doc.id, signatures),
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
