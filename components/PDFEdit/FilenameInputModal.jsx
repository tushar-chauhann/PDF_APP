import React from "react";
import { View, Text, TextInput, TouchableOpacity, Modal } from "react-native";

const FilenameInputModal = ({
    visible,
    onClose,
    onSave,
    filename,
    onChangeFilename,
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
                    className="rounded-2xl w-full max-w-sm overflow-hidden p-6"
                    style={{ backgroundColor: theme.card }}
                >
                    <Text
                        className="text-xl font-bold text-center mb-2"
                        style={{ color: theme.text }}
                    >
                        Save PDF As
                    </Text>
                    <Text
                        className="text-center mb-4"
                        style={{ color: theme.subtext }}
                    >
                        Enter a filename for your document
                    </Text>

                    <TextInput
                        className="border rounded-lg p-3 mb-4"
                        style={{
                            borderColor: theme.border,
                            color: theme.text,
                            backgroundColor: theme.background
                        }}
                        value={filename}
                        onChangeText={(text) => {
                            // Remove emojis and special characters
                            const cleanText = text.replace(/[^\w\s.-]/g, "");
                            onChangeFilename(cleanText);
                        }}
                        placeholder="Enter filename"
                        placeholderTextColor={theme.subtext}
                        autoFocus={true}
                    />

                    <View className="flex-row justify-between">
                        <TouchableOpacity
                            className="py-3 px-6 rounded-lg"
                            style={{ backgroundColor: theme.background }}
                            onPress={onClose}
                            disabled={disabled}
                        >
                            <Text className="font-medium" style={{ color: theme.text }}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className="py-3 px-6 rounded-lg bg-purple-600"
                            onPress={() => onSave(filename)}
                            disabled={disabled || !filename.trim()}
                        >
                            <Text className="text-white font-medium">Save</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default FilenameInputModal;
