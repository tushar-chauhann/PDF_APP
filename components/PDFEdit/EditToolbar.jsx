import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EditToolbar = ({ onSignaturePress, onStampPress, disabled, theme = {} }) => {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={{
                backgroundColor: theme.background,
                paddingBottom: insets.bottom > 0 ? insets.bottom + 10 : 24,
                paddingTop: 12,
                paddingHorizontal: 16
            }}
        >
            <View
                className="flex-row rounded-2xl p-3 justify-evenly"
                style={{ backgroundColor: theme.card }}
            >
                <TouchableOpacity
                    className="items-center flex-1"
                    onPress={onSignaturePress}
                    disabled={disabled}
                >
                    <View
                        className="w-12 h-12 rounded-full items-center justify-center mb-1 shadow"
                        style={{ backgroundColor: theme.background }}
                    >
                        <MaterialIcons name="edit" size={22} color="#6b21a8" />
                    </View>
                    <Text className="font-medium" style={{ color: theme.text }}>Signature</Text>
                </TouchableOpacity>

                <View className="w-px mx-2" style={{ backgroundColor: theme.border }} />

                <TouchableOpacity
                    className="items-center flex-1"
                    onPress={onStampPress}
                    disabled={disabled}
                >
                    <View
                        className="w-12 h-12 rounded-full items-center justify-center mb-1 shadow"
                        style={{ backgroundColor: theme.background }}
                    >
                        <MaterialIcons name="image" size={22} color="#2563eb" />
                    </View>
                    <Text className="font-medium" style={{ color: theme.text }}>Stamp</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default EditToolbar;
