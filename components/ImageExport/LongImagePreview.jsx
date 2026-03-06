// components/LongImagePreview.jsx
import React from "react";
import { View, Text, Image, Dimensions } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function LongImagePreview({
  longImage,
  longImageViewRef,
  setIsLongImageReady,
}) {
  if (!longImage) return null;

  return (
    <View className="items-center">
      <Text className="text-center text-gray-500 mb-4 font-medium">
        Preview: All {longImage.pageCount} pages will be saved as ONE
        continuous long image
      </Text>

      <View
        ref={longImageViewRef}
        collapsable={false}
        style={{
          backgroundColor: "white",
          borderRadius: 16,
          overflow: "hidden",
        }}
        onLayout={() => setIsLongImageReady(true)}
      >
        {longImage.pageUris.map((uri, index) => (
          <Image
            key={index}
            source={{ uri }}
            style={{
              width: screenWidth * 0.85,
              height: screenHeight * 0.6,
              resizeMode: "contain",
            }}
            onLoad={() => {
              if (index === longImage.pageUris.length - 1) {
                setIsLongImageReady(true);
              }
            }}
          />
        ))}
      </View>
    </View>
  );
}
