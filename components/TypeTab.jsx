import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { fonts } from "./signature/fonts";


export default function TypeTab({
  typedText,
  setTypedText,
  color,
  setColor,
  fontIdx,
  setFontIdx,
  handleSave,
  clearAll
}) {
  return (
    <View className="flex-1">
      <TextInput
        placeholder="Type your name"
        value={typedText}
        onChangeText={(text) => {
          const cleanText = text.replace(/[^\w\s.-]/g, "");
          setTypedText(cleanText);
        }}
        className="border border-black/10 rounded-xl px-3 py-2 mt-1 text-black"
        placeholderTextColor="#666"
      />

      <View className="flex-row items-center mt-3">
        <Text className="text-xs font-semibold mr-2 text-black">Color:</Text>

        {["#111827", "#2563eb", "#ef4444", "#10b981"].map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setColor(c)}
            className={`w-7 h-7 rounded-full mr-2 ${
              color === c ? "border-2 border-blue-600" : "border border-black/10"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </View>

      <Text className="mt-3 mb-1 text-xs font-semibold text-black">
        Style
      </Text>

      <View className="flex-row flex-wrap">
        {fonts.map((f, i) => (
          <TouchableOpacity
            key={f.label}
            onPress={() => setFontIdx(i)}
            className={`px-2 py-1 rounded-lg mr-2 mb-2 ${
              fontIdx === i ? "bg-blue-600" : "bg-gray-200"
            }`}
          >
            <Text
              className={`${
                fontIdx === i ? "text-white" : "text-gray-800"
              } text-xs`}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="mt-2 flex-1 items-center justify-center border border-dashed border-black/10 rounded-xl">
        <Text
          className="text-3xl text-black"
          style={{
            color,
            fontFamily: fonts[fontIdx].fontFamily,
            fontWeight: fonts[fontIdx].fontWeight,
            fontStyle: fonts[fontIdx].fontStyle || "normal",
            textAlign: "center",
          }}
        >
          {typedText || "Preview"}
        </Text>
      </View>

      <View className="flex-row justify-between mt-3">
        <TouchableOpacity
          onPress={clearAll}
          className="px-4 py-2 bg-gray-200 rounded-xl"
        >
          <Text className="font-semibold text-black">Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSave}
          className="px-4 py-2 bg-green-600 rounded-xl"
        >
          <Text className="text-white font-bold">Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
