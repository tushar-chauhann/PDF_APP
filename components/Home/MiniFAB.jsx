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
      className="absolute bottom-[90px] right-8 w-12 h-12 rounded-full items-center justify-center"
    >
      <View
        style={{
          backgroundColor: bgColor,
        }}
        className="w-full h-full rounded-full items-center justify-center"
      >
        <TouchableOpacity onPress={onPress}>
          <MaterialIcons name={icon} size={24} color="white" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
