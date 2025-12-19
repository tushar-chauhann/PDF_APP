import React from "react";
import { View, Text } from "react-native";

export default function DocumentTableHeader({ theme }) {
  return (
    <View
      className="flex-row border-b pb-2 mb-1 px-4"
      style={{
        backgroundColor: theme.card,
        borderColor: theme.border,
      }}
    > 
      <View style={{ flex: 2, justifyContent: "center" }}>
        <Text
          style={{
            color: theme.text,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          Doc. Name
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text
          style={{
            color: theme.text,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          Status
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text
          style={{
            color: theme.text,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          Last Update
        </Text>
      </View>
    </View>
  );
}
