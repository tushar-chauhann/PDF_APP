import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

function formatUpdatedAt(timestamp) {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DocumentRow({
  item,
  theme,
  darkMode,
  navigation,
}) {
  const onPressRow = () => {
    const status = item?.status?.toLowerCase();

    if (status === "received") {
      navigation.navigate("PDFViewer", {
        doc: {
          ...item,
          filePath: item.filePath || item.url || item.signedUrl,
        },
      });
      return;
    }

    navigation.navigate("DocumentDetail", { doc: item });
  };

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPressRow}>
      <View
        className="flex-row py-3 px-4 border-b"
        style={{ borderColor: theme.border }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 2, color: theme.text, paddingLeft: 10 }}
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
          style={{
            flex: 1,
            textAlign: "right",
            paddingRight: 10,
            color: darkMode ? "#FFFFFF" : theme.subtext,
          }}
        >
          {formatUpdatedAt(item.addedAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
