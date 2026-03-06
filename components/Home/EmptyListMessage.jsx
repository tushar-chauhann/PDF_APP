import React from "react";
import { Text } from "react-native";

export default function EmptyListMessage({ theme }) {
  return (
    <Text
      className="text-center mt-5 text-[14px]"
      style={{ color: theme.subtext }}
    >
      No recent documents
    </Text>
  );
}
