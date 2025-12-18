// components/PageImagesPreview.jsx
import React from "react";
import { View, Text, Image, Dimensions } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function PageImagesPreview({ generatedImages }) {
  if (!generatedImages || generatedImages.length === 0) return null;

  return (
    <View>
      <Text className="text-center text-gray-500 mb-4 font-medium">
        Preview: Each selected page will be saved as a separate image
      </Text>

      {generatedImages.map((img) => (
        <View
          key={img.id}
          className="mb-4 bg-white rounded-2xl shadow-lg p-4"
        >
          <Image
            source={{ uri: img.uri }}
            style={{
              width: screenWidth * 0.85,
              height: screenHeight * 0.6,
              resizeMode: "contain",
            }}
          />
          <Text className="text-center text-gray-700 mt-2">
            Page {img.pageNumber}
          </Text>
        </View>
      ))}
    </View>
  );
}
