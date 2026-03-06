import React from "react";
import { TouchableOpacity, Animated, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function MiniFAB({
  animationStyle,
  bgColor,
  icon,
  onPress,
}) {
  return (
    <Animated.View
      style={animationStyle}
      className="absolute bottom-16 w-12 h-12 rounded-full items-center justify-center"
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        className="w-full h-full"
      >
        <View
          style={{
            backgroundColor: bgColor,
          }}
          className="w-full h-full rounded-full items-center justify-center shadow-sm"
        >
          <MaterialIcons name={icon} size={24} color="white" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
