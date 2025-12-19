import { View } from "react-native";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function AppView({ style, ...props }) {
  const { theme } = useContext(AppContext);
  return (
    <View {...props} style={[{ backgroundColor: theme.background }, style]} />
  );
}
