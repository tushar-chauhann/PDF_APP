import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EditHeader = ({
    navigation,
    currentPage,
    totalPages,
    onSavePress,
    isWorking, // combined isSaving || isConverting
    theme = {}, // Accept theme prop
    isCompleteMode = false, // New prop
    onCompletePress, // New prop
}) => {
    const insets = useSafeAreaInsets();

    return (
        <View style={{ backgroundColor: theme.background }}>
            {/* Explicit background for status bar */}
            <View style={{ height: insets.top, backgroundColor: "#24293D" }} />

            <View className="flex-row items-center justify-between px-4 pt-2">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    accessibilityLabel="Close editor"
                    className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
                >
                    <MaterialIcons name="close" size={22} color="#fff" />
                </TouchableOpacity>

                <View className="items-center">
                    <Text className="text-lg font-bold" style={{ color: theme.text }}>PDF Editor</Text>
                    <Text style={{ color: theme.subtext }}>
                        Page {currentPage} of {totalPages}
                    </Text>
                </View>

                <TouchableOpacity
                    onPress={isCompleteMode ? onCompletePress : onSavePress}
                    disabled={isWorking}
                    accessibilityLabel={isCompleteMode ? "Complete document" : "Save changes"}
                    className={`h-10 px-4 rounded-full items-center justify-center flex-row ${isCompleteMode ? "bg-blue-600" : "bg-green-500"
                        }`}
                    style={{ minWidth: isCompleteMode ? 100 : 40 }}
                >
                    {isWorking ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : isCompleteMode ? (
                        <>
                            <Text className="text-white font-bold mr-1">Complete</Text>
                            <MaterialIcons name="done-all" size={20} color="#fff" />
                        </>
                    ) : (
                        <MaterialIcons name="check" size={22} color="#fff" />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default EditHeader;
