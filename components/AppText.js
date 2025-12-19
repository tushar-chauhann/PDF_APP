import { Text } from "react-native";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function AppText({ style, ...props }) {
  const { theme } = useContext(AppContext);
  console.log("🎨 AppText color:", theme.text);
  return <Text {...props} style={[{ color: theme.text }, style]} />;
}

