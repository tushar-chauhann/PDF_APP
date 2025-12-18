import React from "react";
import { TouchableOpacity, Animated } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function MainFAB({ rotation, onPress }) {
  return (
    <Animated.View
      style={{ transform: [{ rotate: rotation }] }}
      className="absolute bottom-[40px] right-6 w-14 h-14 rounded-full bg-[#2F364F] items-center justify-center shadow-lg"
    >
      <TouchableOpacity onPress={onPress}>
        <MaterialIcons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
}
