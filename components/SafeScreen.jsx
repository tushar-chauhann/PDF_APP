import React from "react";
import {
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export default function SafeScreen({
    children,
    style,
    statusBarColor = "transparent",
    statusBarStyle = "light",
    statusBarBgColor = "#24293D", // Dark navy for status bar area
    edges = ["top", "left", "right", "bottom"],
}) {
    return (
        <SafeAreaView
            style={[{ flex: 1, backgroundColor: statusBarBgColor }, style]}
            edges={edges}
        >
            <StatusBar
                style={statusBarStyle}
                // backgroundColor is ignored in edge-to-edge, removed to fix warning
                translucent
            />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>{children}</View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
