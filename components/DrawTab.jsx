import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Signature from "react-native-signature-canvas";

export default function DrawTab({
  color,
  setColor,
  width,
  setWidth,
  signatureStyle,
  padRef,
  handleSignatureOK,
  handleSignatureEnd,
  clearAll,
  handleSave,
  theme = {}
}) {
  return (
    <View className="flex-1">
      <View className="flex-row items-center mb-2">
        <Text className="text-xs font-semibold mr-2" style={{ color: theme.text }}>Color:</Text>
        {["#000000", "#2563eb", "#ef4444", "#10b981"].map((c) => (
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

      <View className="flex-row items-center mb-2 space-x-2">
        <Text className="text-xs font-semibold" style={{ color: theme.text }}>Width:</Text>

        <View className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
          <View
            className="h-2"
            style={{ width: `${(width / 10) * 100}%`, backgroundColor: theme.secondary || "#2563eb" }}
          />
        </View>

        <TouchableOpacity
          onPress={() => setWidth(Math.max(1, width - 1))}
          className="px-2 py-1 rounded"
          style={{ backgroundColor: theme.background }}
        >
          <Text style={{ color: theme.text }}>-</Text>
        </TouchableOpacity>

        <Text className="text-xs" style={{ color: theme.text }}>{width}px</Text>

        <TouchableOpacity
          onPress={() => setWidth(Math.min(10, width + 1))}
          className="px-2 py-1 rounded"
          style={{ backgroundColor: theme.background }}
        >
          <Text style={{ color: theme.text }}>+</Text>
        </TouchableOpacity>
      </View>

      <View
        className="flex-1 border rounded-xl overflow-hidden"
        style={{ borderColor: theme.border, backgroundColor: "#fff" }} // Keep signature bg white for contrast or create a specific canvas color if needed
      >
        <Signature
          key={`signature-${color}-${width}`}
          ref={padRef}
          onOK={handleSignatureOK}
          onEnd={handleSignatureEnd}
          onEmpty={() => { }}
          webStyle={`
            .m-signature-pad--footer{display:none}
            .m-signature-pad{box-shadow:none;border:0}
            body,html{width:100%;height:100%}
          `}
          penColor={signatureStyle.penColor}
          minWidth={signatureStyle.minWidth}
          maxWidth={signatureStyle.maxWidth}
          dotSize={signatureStyle.dotSize}
          backgroundColor="rgba(0,0,0,0)"
          descriptionText=""
          clearText="Clear"
          confirmText="Save"
        />
      </View>

      <View className="flex-row justify-between mt-2">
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
