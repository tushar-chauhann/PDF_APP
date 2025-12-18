import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Modal, ScrollView } from "react-native";
import { MaterialIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";

import StampCreateTab from "./StampCreateTab";
import StampUploadTab from "./StampUploadTab";
import StampHistoryTab from "./StampHistoryTab";
import useStampEngine from "./useStampEngine";

export default function StampModal({ visible, onClose, onSave }) {
  const [tab, setTab] = useState("stamp");
  const [subject, setSubject] = useState("");
  const [author, setAuthor] = useState("");
  const [signedBy, setSignedBy] = useState("");
  const [stampStyle, setStampStyle] = useState("normal");
  const [color, setColor] = useState("black");
  const [uploadedStamps, setUploadedStamps] = useState([]);
  const [stampHistory, setStampHistory] = useState([]);

  const [dateTimeOption, setDateTimeOption] = useState("none");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customDateText, setCustomDateText] = useState("");
  const [customTime, setCustomTime] = useState("");

  const dateTimeOptions = [
    { key: "none", label: "None" },
    { key: "date", label: "Date only" },
    { key: "time", label: "Time only" },
    { key: "datetime", label: "Date & Time" },
    { key: "custom", label: "Custom" },
  ];

  // Extracted logic hook
  const {
    getTextSize,
    renderCircularStamp,
    renderNormalStamp,
    renderHistoryStampPreview,
    handleDateInput,
    handleTimeInput,
    pickImage,
    deleteUploadedStamp,
    handleUploadedStampClick,
    formatDate,
    loadStampHistory,
    saveToHistory,
    deleteFromHistory,
    filteredStampHistory,
  } = useStampEngine(
    subject,
    author,
    signedBy,
    stampStyle,
    color,
    uploadedStamps,
    setUploadedStamps,
    stampHistory,
    setStampHistory,
    customDateText,
    setCustomDateText,
    customTime,
    setCustomTime
  );

  useEffect(() => {
    loadStampHistory();
  }, []);

  const clearAll = () => {
    setSubject("");
    setAuthor("");
    setSignedBy("");
    setColor("black");
    setStampStyle("normal");
    setUploadedStamps([]);
    setDateTimeOption("none");
    setCustomDateText("");
    setCustomTime("");
  };

  const handleSave = () => {
    if (tab === "stamp" && !subject.trim()) {
      showCustomAlert("Validation", "Please enter a subject for the stamp.");
      return;
    }

    let stampData;

    if (tab === "stamp") {
      stampData = {
        type: "stamp",
        subject,
        author,
        signedBy,
        stampStyle,
        color,
        dateTime: formatDate(dateTimeOption),
      };
    } else if (tab === "upload") {
      if (uploadedStamps.length === 0) {
        showCustomAlert("Validation", "Please upload at least one image.");
        return;
      }
      stampData = {
        type: "image",
        uri: uploadedStamps[0].uri,
      };
    }

    if (stampData) {
      saveToHistory(stampData);
      onSave(stampData);
      onClose();
    }
  };

  const renderTabIcon = (tabName) => {
    switch (tabName) {
      case "stamp":
        return (
          <FontAwesome5
            name="stamp"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      case "upload":
        return (
          <Ionicons
            name="cloud-upload"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      case "history":
        return (
          <MaterialIcons
            name="history"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="w-full h-[85%] bg-white rounded-t-2xl overflow-hidden">
          {/* Header */}
          <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <Text className="text-lg font-bold text-black">Stamp Manager</Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <MaterialIcons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View className="flex-row bg-gray-50">
            {[
              { key: "stamp", label: "Create" },
              { key: "upload", label: "Upload" },
              { key: "history", label: "History" },
            ].map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                className={`flex-1 p-3 border-b-2 flex-row items-center justify-center space-x-2 ${
                  tab === t.key
                    ? "border-blue-500 bg-white"
                    : "border-transparent"
                }`}
              >
                {renderTabIcon(t.key)}
                <Text
                  className={`font-semibold ${
                    tab === t.key ? "text-blue-500" : "text-gray-800"
                  }`}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Content */}
          <ScrollView
            className="flex-1 px-4"
            contentContainerStyle={{ paddingBottom: 80 }}
          >
            {tab === "stamp" && (
              <StampCreateTab
                subject={subject}
                setSubject={setSubject}
                author={author}
                setAuthor={setAuthor}
                signedBy={signedBy}
                setSignedBy={setSignedBy}
                stampStyle={stampStyle}
                setStampStyle={setStampStyle}
                color={color}
                setColor={setColor}
                dateTimeOption={dateTimeOption}
                setDateTimeOption={setDateTimeOption}
                showDropdown={showDropdown}
                setShowDropdown={setShowDropdown}
                showCustomInput={showCustomInput}
                setShowCustomInput={setShowCustomInput}
                customDateText={customDateText}
                setCustomDateText={setCustomDateText}
                customTime={customTime}
                setCustomTime={setCustomTime}
                dateTimeOptions={dateTimeOptions}
                handleDateInput={handleDateInput}
                handleTimeInput={handleTimeInput}
                formatDate={formatDate}
                renderCircularStamp={renderCircularStamp}
                renderNormalStamp={renderNormalStamp}
              />
            )}

            {tab === "upload" && (
              <StampUploadTab
                uploadedStamps={uploadedStamps}
                pickImage={pickImage}
                deleteUploadedStamp={deleteUploadedStamp}
                handleUploadedStampClick={handleUploadedStampClick}
              />
            )}

            {tab === "history" && (
              <StampHistoryTab
                filteredStampHistory={filteredStampHistory}
                renderHistoryStampPreview={renderHistoryStampPreview}
                deleteFromHistory={deleteFromHistory}
                onSave={onSave}
                onClose={onClose}
              />
            )}
          </ScrollView>

          {/* Footer */}
          <View className="flex-row justify-between px-4 py-3 border-t border-gray-200 bg-white absolute bottom-0 left-0 right-0">
            {tab !== "history" && (
              <TouchableOpacity
                onPress={clearAll}
                className="px-4 py-2 bg-gray-200 rounded-lg flex-row items-center space-x-1"
              >
                <MaterialIcons name="clear" size={16} color="#374151" />
                <Text className="font-semibold text-black">Clear</Text>
              </TouchableOpacity>
            )}
            {tab !== "history" && (
              <TouchableOpacity
                onPress={handleSave}
                className="px-4 py-2 bg-green-600 rounded-lg flex-row items-center space-x-1"
              >
                <MaterialIcons name="save" size={16} color="white" />
                <Text className="text-white font-bold">
                  {tab === "stamp" ? "Save Stamp" : "Use Stamp"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onCancel={() => setAlertVisible(false)}
        onOk={() => {
          setAlertVisible(false);
          alertConfirm();
        }}
        theme={{
          card: "#fff",
          text: "#000",
          subtext: "#777",
        }}
      />
    </Modal>
  );
}
