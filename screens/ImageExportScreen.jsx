import { useState, useEffect, useRef } from "react";
import { View, ScrollView } from "react-native";

import SuccessNotificationBanner from "../components/ImageExport/SuccessNotificationBanner";
import ImageExportHeader from "../components/ImageExport/ImageExportHeader";
import ExportTypeDropdown from "../components/ImageExport/ExportTypeDropdown";
import LongImagePreview from "../components/ImageExport/LongImagePreview";
import PageImagesPreview from "../components/ImageExport/PageImagesPreview";
import GeneratingLoader from "../components/ImageExport/GeneratingLoader";
import ExportActionBar from "../components/ImageExport/ExportActionBar";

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

  const { showNotification, slideAnim } = useNotificationBanner(signaturesApplied);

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

  const { isProcessing, handleShare, handleSaveToDevice } =
    useImageExportActions(
      exportType,
      generatedImages,
      longImage,
      filename,
      signaturesApplied,
      createSingleLongImage
    );

  const { navigateToPageSelection } = usePageNavigation(
    navigation,
    totalPages,
    selectedPages,
    pdfPages,
    filename,
    signaturesApplied,
    currentPageWithSignatures
  );

  useEffect(() => {
    generateImages();
  }, [exportType, selectedPages]);

  return (
    <View className="flex-1 bg-white">

      <SuccessNotificationBanner
        showNotification={showNotification}
        slideAnim={slideAnim}
        signaturesApplied={signaturesApplied}
      />

      <View className="pt-12" />

      <ImageExportHeader
        navigation={navigation}
        exportType={exportType}
        setShowDropdown={setShowDropdown}
        showDropdown={showDropdown}
        navigateToPageSelection={navigateToPageSelection}
      />

      <ExportTypeDropdown
        showDropdown={showDropdown}
        setShowDropdown={setShowDropdown}
        exportType={exportType}
        setExportType={setExportType}
      />

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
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

      <ExportActionBar
        handleShare={handleShare}
        handleSaveToDevice={handleSaveToDevice}
        isProcessing={isProcessing}
        isGenerating={isGenerating}
      />
    </View>
  );
}
