import React from "react";
import { View, Text } from "react-native";

export default function DocumentRow({ item, theme }) {
  return (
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
          color: theme.subtext,
        }}
      >
        {item.addedAt}
      </Text>
    </View>
  );
}
