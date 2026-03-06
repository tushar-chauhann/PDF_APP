import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function DocumentRow({ item, theme }) {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate("PDFViewer", {
          doc: {
            ...item,
            filePath: item.filePath || item.url || item.signedUrl,
          },
        });
      }}
    >
      <View
        className="flex-row py-3 px-4 border-b"
        style={{
          borderColor: theme.border,
          backgroundColor: theme.text === "#000000" ? "#FFFFFF" : "#000000"
        }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 1, color: theme.text }}
        >
          {item.name}
        </Text>

        <Text
          style={{
            flex: 1,
            textAlign: "center",
            fontWeight: "600",
            color:
              item.status === "sent"
                ? "#007AFF"
                : item.status === "received"
                  ? "#FF9500"
                  : item.status === "completed"
                    ? "#34D399"
                    : theme.text,
          }}
        >
          {item.status}
        </Text>

        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            textAlign: "left",
            paddingLeft: 8,
            color: theme.subtext,
          }}
        >
          {new Date(item.addedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
