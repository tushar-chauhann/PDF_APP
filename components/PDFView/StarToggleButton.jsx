// components/StarToggleButton.jsx
import React from "react";
import { TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function StarToggleButton({ isStarred, toggleStar }) {
  return (
    <TouchableOpacity
      onPress={toggleStar}
      accessibilityLabel="Toggle Star"
      className="absolute top-3 right-3 bg-black/30 rounded-full p-2"
    >
      <MaterialIcons
        name={isStarred ? "star" : "star-border"}
        size={24}
        color="yellow"
      />
    </TouchableOpacity>
  );
}
