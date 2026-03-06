import { useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    ScrollView,
    Alert,
    ActivityIndicator
} from "react-native";
import { MaterialIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { WebView } from "react-native-webview";

import StampCreateTab from "./StampCreateTab";
import StampUploadTab from "./StampUploadTab";
import StampHistoryTab from "./StampHistoryTab";
import useStampEngine from "../../hooks/useStampEngine";
import useStampHistory from "../../hooks/useStampHistory";

export default function StampModal({ visible, onClose, onSave, theme = {} }) {
    const [tab, setTab] = useState("stamp");
    const [subject, setSubject] = useState("");
    const [author, setAuthor] = useState("");
    const [signedBy, setSignedBy] = useState("");
    const [stampStyle, setStampStyle] = useState("normal");
    const [color, setColor] = useState("black");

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

    // Custom hooks for business logic
    const {
        uploadedStamps,
        setUploadedStamps,
        isProcessing,
        webviewRef,
        webviewHtml,
        onWebViewMessage,
        getTextSize,
        handleDateInput,
        handleTimeInput,
        pickImage,
        deleteUploadedStamp,
        formatDate,
        handleUploadedStampClick,
    } = useStampEngine(
        subject,
        author,
        signedBy,
        stampStyle,
        color,
        dateTimeOption,
        customDateText,
        setCustomDateText,
        customTime,
        setCustomTime
    );

    const {
        loadStampHistory,
        saveToHistory,
        deleteFromHistory,
        filteredStampHistory,
    } = useStampHistory();

    useEffect(() => {
        loadStampHistory();
    }, [loadStampHistory]);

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
            Alert.alert("Validation", "Please enter a subject for the stamp.");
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
                Alert.alert("Validation", "Please upload at least one image.");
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
                        color={tab === tabName ? theme.secondary || "#3B82F6" : theme.subtext || "#6B7280"}
                    />
                );
            case "upload":
                return (
                    <Ionicons
                        name="cloud-upload"
                        size={16}
                        color={tab === tabName ? theme.secondary || "#3B82F6" : theme.subtext || "#6B7280"}
                    />
                );
            case "history":
                return (
                    <MaterialIcons
                        name="history"
                        size={16}
                        color={tab === tabName ? theme.secondary || "#3B82F6" : theme.subtext || "#6B7280"}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View className="flex-1 bg-black/50 justify-end">
                <View
                    className="w-full h-[85%] rounded-t-2xl overflow-hidden"
                    style={{ backgroundColor: theme.card || "#fff" }}
                >
                    {/* Header */}
                    <View
                        className="flex-row justify-between items-center px-4 py-3 border-b"
                        style={{
                            backgroundColor: theme.background,
                            borderColor: theme.border
                        }}
                    >
                        <Text className="text-lg font-bold" style={{ color: theme.text }}>Stamp Manager</Text>
                        <TouchableOpacity onPress={onClose} className="p-1">
                            <MaterialIcons name="close" size={24} color={theme.icon || "#374151"} />
                        </TouchableOpacity>
                    </View>

                    {/* Tabs */}
                    <View className="flex-row" style={{ backgroundColor: theme.card }}>
                        {[
                            { key: "stamp", label: "Create" },
                            { key: "upload", label: "Upload" },
                            { key: "history", label: "History" },
                        ].map((t) => (
                            <TouchableOpacity
                                key={t.key}
                                onPress={() => setTab(t.key)}
                                className="flex-1 p-3 border-b-2 flex-row items-center justify-center space-x-2"
                                style={{
                                    borderColor: tab === t.key ? theme.secondary : "transparent",
                                    backgroundColor: tab === t.key ? (theme.secondary + "10") : "transparent"
                                }}
                            >
                                {renderTabIcon(t.key)}
                                <Text
                                    className="font-semibold"
                                    style={{ color: tab === t.key ? theme.secondary : theme.subtext }}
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
                                customTime={customTime}
                                dateTimeOptions={dateTimeOptions}
                                handleDateInput={handleDateInput}
                                handleTimeInput={handleTimeInput}
                                formatDate={formatDate}
                                getTextSize={getTextSize}
                                theme={theme}
                            />
                        )}

                        {tab === "upload" && (
                            <StampUploadTab
                                uploadedStamps={uploadedStamps}
                                pickImage={pickImage}
                                deleteUploadedStamp={deleteUploadedStamp}
                                handleUploadedStampClick={(stamp) => handleUploadedStampClick(stamp, onSave, onClose)}
                                theme={theme}
                            />
                        )}

                        {tab === "history" && (
                            <StampHistoryTab
                                filteredStampHistory={filteredStampHistory}
                                deleteFromHistory={deleteFromHistory}
                                onSave={onSave}
                                onClose={onClose}
                                getTextSize={getTextSize}
                                theme={theme}
                            />
                        )}
                    </ScrollView>

                    {/* Footer */}
                    <View
                        className="flex-row justify-between px-4 py-3 border-t absolute bottom-0 left-0 right-0"
                        style={{
                            backgroundColor: theme.card,
                            borderColor: theme.border
                        }}
                    >
                        {tab !== "history" && (
                            <TouchableOpacity
                                onPress={clearAll}
                                className="px-4 py-2 rounded-lg flex-row items-center space-x-1"
                                style={{ backgroundColor: theme.background }}
                            >
                                <MaterialIcons name="clear" size={16} color={theme.text} />
                                <Text className="font-semibold" style={{ color: theme.text }}>Clear</Text>
                            </TouchableOpacity>
                        )}
                        {tab !== "history" && (
                            <TouchableOpacity
                                onPress={handleSave}
                                className="px-4 py-2 rounded-lg flex-row items-center space-x-1"
                                style={{ backgroundColor: theme.secondary || "#059669" }}
                            >
                                <MaterialIcons name="save" size={16} color="white" />
                                <Text className="text-white font-bold">
                                    {tab === "stamp" ? "Save Stamp" : "Use Stamp"}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Hidden WebView for Image Processing */}
                <View style={{ height: 0, width: 0, overflow: 'hidden' }}>
                    <WebView
                        ref={webviewRef}
                        source={{ html: webviewHtml }}
                        onMessage={onWebViewMessage}
                        javaScriptEnabled={true}
                    />
                </View>

                {isProcessing && (
                    <View className="absolute inset-0 bg-black/50 items-center justify-center z-50 rounded-xl">
                        <ActivityIndicator size="large" color="#ffffff" />
                        <Text className="text-white mt-2 font-semibold">Removing background...</Text>
                    </View>
                )}
            </View>
        </Modal>
    );
}
