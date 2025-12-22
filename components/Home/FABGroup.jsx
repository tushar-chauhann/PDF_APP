import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function FABGroup({ children, bottom = 0 }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottom + insets.bottom - 15,
        zIndex: 9999, 
        elevation: 9999, 
      }}
    > 
      {children}
    </View>
  );
}
