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
  clearAll,
  theme = {}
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
        className="border rounded-xl px-3 py-2 mt-1"
        style={{
          borderColor: theme.border,
          color: theme.text,
          backgroundColor: theme.background
        }}
        placeholderTextColor={theme.subtext || "#666"}
      />

      <View className="flex-row items-center mt-3">
        <Text className="text-xs font-semibold mr-2" style={{ color: theme.text }}>Color:</Text>

        {["#111827", "#2563eb", "#ef4444", "#10b981"].map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setColor(c)}
            className={`w-7 h-7 rounded-full mr-2`}
            style={{
              backgroundColor: c,
              borderColor: color === c ? theme.secondary : theme.border,
              borderWidth: color === c ? 2 : 1
            }}
          />
        ))}
      </View>

      <Text className="mt-3 mb-1 text-xs font-semibold" style={{ color: theme.text }}>
        Style
      </Text>

      <View className="flex-row flex-wrap">
        {fonts.map((f, i) => (
          <TouchableOpacity
            key={f.label}
            onPress={() => setFontIdx(i)}
            className={`px-2 py-1 rounded-lg mr-2 mb-2`}
            style={{
              backgroundColor: fontIdx === i ? (theme.secondary || "#2563eb") : (theme.card || "#e5e7eb")
            }}
          >
            <Text
              className={`text-xs`}
              style={{
                color: fontIdx === i ? "#fff" : theme.text
              }}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View
        className="mt-2 flex-1 items-center justify-center border border-dashed rounded-xl"
        style={{ borderColor: theme.border, backgroundColor: "#fff" }}
      >
        <Text
          className="text-3xl"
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
          className="px-4 py-2 rounded-xl"
          style={{ backgroundColor: theme.background || "#e5e7eb" }}
        >
          <Text className="font-semibold" style={{ color: theme.text }}>Clear</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSave}
          className="px-4 py-2 rounded-xl"
          style={{ backgroundColor: theme.secondary || "#059669" }}
        >
          <Text className="text-white font-bold">Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
