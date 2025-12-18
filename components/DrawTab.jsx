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
  handleSave
}) {
  return (
    <View className="flex-1">
      <View className="flex-row items-center mb-2">
        <Text className="text-xs font-semibold mr-2 text-black">Color:</Text>
        {["#000000", "#2563eb", "#ef4444", "#10b981"].map((c) => (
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

      <View className="flex-row items-center mb-2 space-x-2">
        <Text className="text-xs font-semibold text-black">Width:</Text>

        <View className="flex-1 h-2 bg-gray-300 rounded-full overflow-hidden">
          <View
            className="h-2 bg-blue-600"
            style={{ width: `${(width / 10) * 100}%` }}
          />
        </View>

        <TouchableOpacity
          onPress={() => setWidth(Math.max(1, width - 1))}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          <Text className="text-black">-</Text>
        </TouchableOpacity>

        <Text className="text-xs text-black">{width}px</Text>

        <TouchableOpacity
          onPress={() => setWidth(Math.min(10, width + 1))}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          <Text className="text-black">+</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 border border-black/10 rounded-xl overflow-hidden bg-white">
        <Signature
          key={`signature-${color}-${width}`}
          ref={padRef}
          onOK={handleSignatureOK}
          onEnd={handleSignatureEnd}
          onEmpty={() => {}}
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
