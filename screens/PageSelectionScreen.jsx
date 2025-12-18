import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const { width: screenWidth } = Dimensions.get("window");

export default function PageSelectionScreen({ navigation, route }) {
  const {
    totalPages,
    selectedPages: initialSelected,
    pdfPages,
    filename,
    signaturesApplied = 0,
    currentPageWithSignatures,
  } = route.params;

  const [selectedPages, setSelectedPages] = useState(initialSelected || []);
  const [allSelected, setAllSelected] = useState(false);
  const [isThreeColumn, setIsThreeColumn] = useState(false);

  // Notification state
  const [showNotice, setShowNotice] = useState(false);
  const slideAnim = useState(new Animated.Value(-100))[0];

  useEffect(() => {
    setAllSelected(selectedPages.length === totalPages);
  }, [selectedPages, totalPages]);

  // Trigger iOS-style notification when signature is applied
  useEffect(() => {
    if (signaturesApplied > 0) {
      setShowNotice(true);

      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 400,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }).start(() => setShowNotice(false));
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [signaturesApplied]);

  const togglePageSelection = (pageNumber) => {
    setSelectedPages((prev) => {
      if (prev.includes(pageNumber)) {
        return prev.filter((p) => p !== pageNumber);
      } else {
        return [...prev, pageNumber].sort((a, b) => a - b);
      }
    });
  };

  const toggleAllSelection = () => {
    if (allSelected) {
      setSelectedPages([]);
    } else {
      setSelectedPages(Array.from({ length: totalPages }, (_, i) => i + 1));
    }
  };

  // ✅ Updated Preview: Go back instead of navigate forward
  const handlePreview = () => {
    navigation.navigate("ImageExport", {
      pdfPages,
      selectedPages,
      totalPages,
      filename,
      signaturesApplied,
      currentPageWithSignatures,
    });
  };

  const renderPage = (pageNumber) => {
    const isSelected = selectedPages.includes(pageNumber);
    const hasSignatures = signaturesApplied > 0 && pageNumber === 1;

    const columns = isThreeColumn ? 3 : 2;
    const pageWidth = (screenWidth - (columns + 1) * 16) / columns;

    return (
      <TouchableOpacity
        key={pageNumber}
        onPress={() => togglePageSelection(pageNumber)}
        className="mb-6"
        style={{ width: pageWidth }}
      >
        <View className="relative">
          <View
            className={`rounded-2xl overflow-hidden ${
              isSelected ? "border-4 border-blue-500" : "border border-gray-200"
            }`}
          >
            <Image
              source={{
                uri:
                  hasSignatures && currentPageWithSignatures
                    ? currentPageWithSignatures
                    : pdfPages[pageNumber - 1] || pdfPages[0],
              }}
              style={{
                width: pageWidth - 8,
                height: (pageWidth - 8) * 1.4,
              }}
              resizeMode="cover"
            />
          </View>

          {/* Signature Indicator */}
          {hasSignatures && (
            <View className="absolute top-3 left-3">
              <View className="bg-green-500 rounded-full w-6 h-6 items-center justify-center">
                <MaterialIcons name="verified" size={16} color="white" />
              </View>
            </View>
          )}

          {/* Selection Indicator */}
          <View className="absolute top-3 right-3">
            <View
              className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                isSelected
                  ? "bg-blue-500 border-blue-500"
                  : "bg-white border-gray-300"
              }`}
            >
              {isSelected && (
                <MaterialIcons name="check" size={16} color="white" />
              )}
            </View>
          </View>

          <Text className="text-center text-gray-900 font-semibold mt-3 text-lg">
            {pageNumber}
            {hasSignatures && (
              <Text className="text-green-600 text-sm"> ✓</Text>
            )}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <View className="pt-12" />

      {/* iOS Style Notification */}
      {showNotice && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            alignSelf: "center",
            width: screenWidth * 0.9,
            transform: [{ translateY: slideAnim }],
            backgroundColor: "#1c1c1e",
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderRadius: 16,
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 5,
            zIndex: 100,
          }}
        >
          <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
            {signaturesApplied} signature{signaturesApplied > 1 ? "s" : ""}{" "}
            applied
          </Text>
          <Text style={{ color: "#9ca3af", fontSize: 13, marginTop: 2 }}>
            Successfully saved
          </Text>
        </Animated.View>
      )}

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pb-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 items-center justify-center"
        >
          <MaterialIcons name="arrow-back-ios" size={24} color="#007AFF" />
        </TouchableOpacity>

        <Text className="text-lg font-semibold text-gray-900">
          Page selection
        </Text>

        {/* Toggle Grid Layout */}
        <TouchableOpacity
          onPress={() => setIsThreeColumn((prev) => !prev)}
          className="w-10 h-10 items-center justify-center"
        >
          <MaterialIcons
            name={isThreeColumn ? "grid-view" : "apps"}
            size={24}
            color="#007AFF"
          />
        </TouchableOpacity>
      </View>

      {/* Pages Grid */}
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="flex-row flex-wrap">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNumber, index) => {
              const columns = isThreeColumn ? 3 : 2;
              const isLastInRow = (index + 1) % columns === 0;

              return (
                <View
                  key={pageNumber}
                  style={{
                    width: `${100 / columns}%`,
                    paddingRight: isLastInRow ? 0 : 16,
                  }}
                >
                  {renderPage(pageNumber)}
                </View>
              );
            }
          )}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={toggleAllSelection}
            className="flex-row items-center"
          >
            <View
              className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${
                allSelected
                  ? "bg-blue-500 border-blue-500"
                  : "bg-white border-gray-300"
              }`}
            >
              {allSelected && (
                <MaterialIcons name="check" size={16} color="white" />
              )}
            </View>
            <Text className="text-gray-900 font-medium text-lg">
              All selected
            </Text>
          </TouchableOpacity>

          {/* ✅ Only Preview Button */}
          <TouchableOpacity
            onPress={handlePreview}
            disabled={selectedPages.length === 0}
            className={`rounded-2xl px-6 py-3 ${
              selectedPages.length > 0 ? "bg-blue-500" : "bg-gray-300"
            }`}
          >
            <Text
              className={`font-semibold ${
                selectedPages.length > 0 ? "text-white" : "text-gray-500"
              }`}
            >
              Preview
              {selectedPages.length > 0 ? ` (${selectedPages.length})` : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
