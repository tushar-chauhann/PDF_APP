import React from "react";
import { Text } from "react-native";

export default function EmptyListMessage({ darkMode }) {
  const subTextColor = darkMode ? "#A1A1AA" : "#6B7280";

  return (
    <Text
      className="text-center mt-5 text-[14px] font-semibold"
      style={{ color: subTextColor }}
    >
      No recent documents
    </Text>
  );
}
