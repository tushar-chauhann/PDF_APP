import { useState, useEffect, useRef } from "react";
import { View, ScrollView } from "react-native";

import SuccessNotificationBanner from "../components/ImageExport/SuccessNotificationBanner";
import ImageExportHeader from "../components/ImageExport/ImageExportHeader";
import ExportTypeDropdown from "../components/ImageExport/ExportTypeDropdown";
import LongImagePreview from "../components/ImageExport/LongImagePreview";
import PageImagesPreview from "../components/ImageExport/PageImagesPreview";
import GeneratingLoader from "../components/ImageExport/GeneratingLoader";
import ExportActionBar from "../components/ImageExport/ExportActionBar";

// ⬇ NEW HOOKS
import useNotificationBanner from "../hooks/useNotificationBanner";
import useImageGeneration from "../hooks/useImageGeneration";
import useImageExportActions from "../hooks/useImageExportActions";
import usePageNavigation from "../hooks/usePageNavigation";

export default function ImageExportScreen({ navigation, route }) {
  const {
    pdfPages,
    selectedPages,
    totalPages,
    filename,
    signaturesApplied = 0,
    currentPageWithSignatures,
  } = route.params;

  const [exportType, setExportType] = useState("long");
  const [showDropdown, setShowDropdown] = useState(false);

  const longImageViewRef = useRef();

  // 🔹 Notification Hook
  const { showNotification, slideAnim } = useNotificationBanner(signaturesApplied);

  // 🔹 Image Generation Hook
  const {
    isGenerating,
    generatedImages,
    longImage,
    isLongImageReady,
    setIsLongImageReady,
    generateImages,
    createSingleLongImage,
  } = useImageGeneration(
    exportType,
    selectedPages,
    totalPages,
    pdfPages,
    longImageViewRef
  );

  // 🔹 Export Actions Hook
  const { isProcessing, handleShare, handleSaveToDevice } =
    useImageExportActions(
      exportType,
      generatedImages,
      longImage,
      filename,
      signaturesApplied,
      createSingleLongImage
    );

  // 🔹 Navigation Hook
  const { navigateToPageSelection } = usePageNavigation(
    navigation,
    totalPages,
    selectedPages,
    pdfPages,
    filename,
    signaturesApplied,
    currentPageWithSignatures
  );

  // Regenerate previews when type/pages change
  useEffect(() => {
    generateImages();
  }, [exportType, selectedPages]);

  return (
    <View className="flex-1 bg-white">

      {/* Notification */}
      <SuccessNotificationBanner
        showNotification={showNotification}
        slideAnim={slideAnim}
        signaturesApplied={signaturesApplied}
      />

      <View className="pt-12" />

      {/* Header */}
      <ImageExportHeader
        navigation={navigation}
        exportType={exportType}
        setShowDropdown={setShowDropdown}
        showDropdown={showDropdown}
        navigateToPageSelection={navigateToPageSelection}
      />

      {/* Dropdown */}
      <ExportTypeDropdown
        showDropdown={showDropdown}
        setShowDropdown={setShowDropdown}
        exportType={exportType}
        setExportType={setExportType}
      />

      {/* Content */}
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {isGenerating ? (
          <GeneratingLoader />
        ) : exportType === "long" ? (
          <LongImagePreview
            longImage={longImage}
            longImageViewRef={longImageViewRef}
            setIsLongImageReady={setIsLongImageReady}
          />
        ) : (
          <PageImagesPreview generatedImages={generatedImages} />
        )}
      </ScrollView>

      {/* Bottom Buttons */}
      <ExportActionBar
        handleShare={handleShare}
        handleSaveToDevice={handleSaveToDevice}
        isProcessing={isProcessing}
        isGenerating={isGenerating}
      />
    </View>
  );
}
