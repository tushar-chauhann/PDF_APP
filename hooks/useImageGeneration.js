// hooks/useImageGeneration.js
import { useState } from "react";
import { ToastAndroid } from "react-native";
import { captureRef } from "react-native-view-shot";

export default function useImageGeneration(
  exportType,
  selectedPages,
  totalPages,
  pdfPages,
  longImageViewRef
) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);
  const [longImage, setLongImage] = useState(null);
  const [isLongImageReady, setIsLongImageReady] = useState(false);

  const generateImages = async () => {
    setIsGenerating(true);
    setIsLongImageReady(false);

    try {
      if (exportType === "long") {
        await generateLongImage();
      } else {
        await generatePageImages();
      }
    } catch (error) {
      console.error("Error generating images:", error);
      ToastAndroid.show("Failed to generate images", ToastAndroid.SHORT);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateLongImage = async () => {
    try {
      const pagesToUse =
        selectedPages.length > 0
          ? selectedPages
          : Array.from({ length: totalPages }, (_, i) => i + 1);

      const pageImages = pagesToUse.map((pageNum) => {
        const pageIndex = pageNum - 1;
        return pdfPages[pageIndex] || pdfPages[0];
      });

      setLongImage({
        pageUris: pageImages,
        pageCount: pageImages.length,
      });

      setTimeout(() => setIsLongImageReady(true), 500);
    } catch (error) {
      console.error("Error generating long image:", error);
      ToastAndroid.show("Failed to generate long image", ToastAndroid.SHORT);
    }
  };

  const generatePageImages = async () => {
    const pagesToUse =
      selectedPages.length > 0
        ? selectedPages
        : Array.from({ length: totalPages }, (_, i) => i + 1);

    const images = pagesToUse.map((pageNum) => {
      const pageIndex = pageNum - 1;
      return {
        id: pageNum,
        uri: pdfPages[pageIndex] || pdfPages[0],
        pageNumber: pageNum,
      };
    });

    setGeneratedImages(images);
  };

  const createSingleLongImage = async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    return await captureRef(longImageViewRef.current, {
      format: "png",
      quality: 1,
      result: "tmpfile",
    });
  };

  return {
    isGenerating,
    generatedImages,
    longImage,
    isLongImageReady,
    setIsLongImageReady,
    generateImages,
    createSingleLongImage,
  };
}
