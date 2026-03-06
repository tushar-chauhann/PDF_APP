import React from "react";
import { View, Text } from "react-native";

export default function DocumentTableHeader({ theme }) {
  return (
    <View
      className="flex-row border-b pb-2 mb-1 px-4"
      style={{
        backgroundColor: theme.text === "#000000" ? "#FFFFFF" : "#000000",
        borderColor: theme.border,
      }}
    >
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: "700",
            textAlign: "left",
          }}
        >
          Doc. Name
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: "700",
            textAlign: "center",
          }}
        >
          Status
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text
          numberOfLines={1}
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: "700",
            textAlign: "left",
            paddingLeft: 9,
          }}
        >
          Last Update
        </Text>
      </View>
    </View>
  );
}
