import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const OptionItem = ({ icon, color, bg, title, subtitle, onPress, disabled, theme }) => (
    <TouchableOpacity
        className="flex-row items-center py-4"
        style={{ borderBottomWidth: 1, borderBottomColor: theme.border }}
        onPress={onPress}
        disabled={disabled}
    >
        <View
            className={`w-10 h-10 rounded-full items-center justify-center mr-3`}
            style={{ backgroundColor: bg }}
        >
            <MaterialIcons name={icon} size={22} color={color} />
        </View>
        <View className="flex-1">
            <Text className="font-medium" style={{ color: theme.text }}>{title}</Text>
            <Text className="text-sm" style={{ color: theme.subtext }}>{subtitle}</Text>
        </View>
        <MaterialIcons name="chevron-right" size={22} color={theme.subtext} />
    </TouchableOpacity>
);

const SaveOptionsModal = ({
    visible,
    onClose,
    actions,
    disabled,
    theme = {},
}) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-center items-center px-6">
                <View
                    className="rounded-2xl w-full max-w-sm overflow-hidden"
                    style={{ backgroundColor: theme.card }}
                >
                    <View className="p-6">
                        <Text
                            className="text-xl font-bold text-center mb-2"
                            style={{ color: theme.text }}
                        >
                            Save Document
                        </Text>
                        <Text
                            className="text-center mb-6"
                            style={{ color: theme.subtext }}
                        >
                            Choose how you want to save your signed document
                        </Text>

                        <OptionItem
                            icon="share"
                            color="#2563eb"
                            bg="#dbeafe" // blue-100
                            title="Share"
                            subtitle="Send via apps"
                            onPress={actions.onShare}
                            disabled={disabled}
                            theme={theme}
                        />

                        <OptionItem
                            icon="print"
                            color="#059669"
                            bg="#dcfce7" // green-100
                            title="Print"
                            subtitle="Print document"
                            onPress={actions.onPrint}
                            disabled={disabled}
                            theme={theme}
                        />

                        <OptionItem
                            icon="save"
                            color="#7c3aed"
                            bg="#f3e8ff" // purple-100
                            title="Save to Device"
                            subtitle="Save as PDF"
                            onPress={actions.onSaveDevice}
                            disabled={disabled}
                            theme={theme}
                        />

                        <OptionItem
                            icon="description"
                            color="#1d4ed8"
                            bg="#dbeafe" // blue-100
                            title="Save to Word"
                            subtitle="Convert to DOCX"
                            onPress={actions.onWord}
                            disabled={disabled}
                            theme={theme}
                        />

                        <OptionItem
                            icon="image"
                            color="#ea580c"
                            bg="#ffedd5" // orange-100
                            title="Save to Image"
                            subtitle="Convert to images"
                            onPress={actions.onImage}
                            disabled={disabled}
                            theme={theme}
                        />

                        {/* ZIP Option logic: checks if handler exists */}
                        {actions.onZip && (
                            <TouchableOpacity
                                className="flex-row items-center py-4"
                                onPress={actions.onZip}
                                disabled={disabled}
                            >
                                <View className="w-10 h-10 rounded-full bg-yellow-100 items-center justify-center mr-3">
                                    <MaterialIcons name="archive" size={22} color="#ca8a04" />
                                </View>
                                <View className="flex-1">
                                    <Text className="font-medium" style={{ color: theme.text }}>Save to ZIP</Text>
                                    <Text className="text-sm" style={{ color: theme.subtext }}>
                                        Compress all pages
                                    </Text>
                                </View>
                                <MaterialIcons name="chevron-right" size={22} color={theme.subtext} />
                            </TouchableOpacity>
                        )}
                    </View>

                    <View
                        className="border-t"
                        style={{ borderTopColor: theme.border }}
                    >
                        <TouchableOpacity
                            className="py-4"
                            onPress={onClose}
                            disabled={disabled}
                        >
                            <Text className="text-center font-medium" style={{ color: theme.subtext }}>
                                Cancel
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default SaveOptionsModal;
