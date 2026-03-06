import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View } from "react-native";

export default function FABGroup({ children }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        bottom: insets.bottom + 85, // Adjusted for TabBar height
        right: 24,
        alignItems: "center",
        zIndex: 9999,
        elevation: 9999,
        height: 300, // Ensure touch area covers expanded buttons
        justifyContent: "flex-end", // Anchor buttons to bottom
      }}
    >
      {children}
    </View>
  );
}
