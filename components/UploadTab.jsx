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
  clearAll,
  theme = {}
}) {
  return (
    <View className="flex-1">
      <View className="flex-row mb-2">
        {tab === "upload" && (
          <TouchableOpacity
            onPress={pickFromLibrary}
            className="px-3 py-2 rounded mr-2"
            style={{ backgroundColor: theme.background || "#e5e7eb" }}
          >
            <Text style={{ color: theme.text }}>Choose image</Text>
          </TouchableOpacity>
        )}

        {tab === "camera" && (
          <TouchableOpacity
            onPress={openCamera}
            className="px-3 py-2 rounded"
            style={{ backgroundColor: theme.background || "#e5e7eb" }}
          >
            <Text style={{ color: theme.text }}>Open camera</Text>
          </TouchableOpacity>
        )}
      </View>

      <View
        className="flex-1 items-center justify-center border border-dashed rounded-xl overflow-hidden"
        style={{ borderColor: theme.border, backgroundColor: "#fff" }}
      >
        {isProcessing ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={theme.secondary || "#2563eb"} />
            <Text className="mt-2" style={{ color: theme.subtext }}>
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
            <MaterialIcons name="image" size={48} color={theme.subtext || "#d1d5db"} />
            <Text className="text-center mt-2" style={{ color: theme.subtext }}>
              {tab === "upload"
                ? "Select an image of your signature"
                : "Capture a photo of your signature"}
            </Text>
          </View>
        )}
      </View>

      <Text className="text-xs mb-1 text-center" style={{ color: theme.subtext }}>
        For perfect results: Use dark ink on white paper with good lighting
      </Text>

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
          disabled={!processedImage && !pickedUri}
        >
          <Text
            className={`font-bold`}
            style={{ color: (processedImage || pickedUri) ? "#fff" : (theme.subtext || "#9CA3AF") }}
          >
            Use Signature
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
