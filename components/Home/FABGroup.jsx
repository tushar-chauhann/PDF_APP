import React from "react";
import { View } from "react-native";

export default function FABGroup({ children }) {
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        bottom: 90,
        right: 0,
        left: 0,
        zIndex: 9999,
        elevation: 9999,
      }}
    >
      {children}
    </View>
  );
}
