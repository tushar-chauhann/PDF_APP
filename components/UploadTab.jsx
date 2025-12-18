import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function UploadTab({
  tab,
  pickFromLibrary,
  openCamera,
  isProcessing,
  processedImage,
  pickedUri,
  handleSave,
  clearAll
}) {
  return (
    <View className="flex-1">
      <View className="flex-row mb-2">
        {tab === "upload" && (
          <TouchableOpacity
            onPress={pickFromLibrary}
            className="px-3 py-2 bg-gray-200 rounded mr-2"
          >
            <Text className="text-black">Choose image</Text>
          </TouchableOpacity>
        )}

        {tab === "camera" && (
          <TouchableOpacity
            onPress={openCamera}
            className="px-3 py-2 bg-gray-200 rounded"
          >
            <Text className="text-black">Open camera</Text>
          </TouchableOpacity>
        )}
      </View>

      <View className="flex-1 items-center justify-center border border-dashed border-black/10 rounded-xl overflow-hidden bg-white">
        {isProcessing ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#2563eb" />
            <Text className="text-gray-500 mt-2">
              Removing background completely...
            </Text>
          </View>
        ) : processedImage ? (
          <Image
            source={{ uri: processedImage }}
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
          />
        ) : pickedUri ? (
          <Image
            source={{ uri: pickedUri }}
            resizeMode="contain"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View className="items-center justify-center p-4">
            <MaterialIcons name="image" size={48} color="#d1d5db" />
            <Text className="text-gray-500 text-center mt-2">
              {tab === "upload"
                ? "Select an image of your signature"
                : "Capture a photo of your signature"}
            </Text>
          </View>
        )}
      </View>

      <Text className="text-xs text-gray-500 mb-1 text-center">
        For perfect results: Use dark ink on white paper with good lighting
      </Text>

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
          disabled={!processedImage && !pickedUri}
        >
          <Text
            className={`font-bold ${
              processedImage || pickedUri ? "text-white" : "text-gray-400"
            }`}
          >
            Use Signature
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
