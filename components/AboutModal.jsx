import React, { useContext } from "react";
import { Modal, View, Text, TouchableOpacity, ScrollView } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";

export default function AboutModal({ visible, onClose }) {
  const { theme, darkMode } = useContext(AppContext);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-4">
        <View
          className="w-full max-w-sm rounded-3xl overflow-hidden"
          style={{ backgroundColor: theme.card }}
        >
          {/* Header */}
          <View
            className="px-6 py-6 items-center"
            style={{
              backgroundColor: theme.background,
              borderBottomWidth: 1,
              borderBottomColor: theme.border,
            }}
          >
            <View
              className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
              style={{ backgroundColor: "#2F364F" }}
            >
              <MaterialIcons name="picture-as-pdf" size={32} color="white" />
            </View>
            <Text
              className="text-xl font-bold"
              style={{ color: theme.text }}
            >
              PDFReader
            </Text>
            <Text
              className="text-sm mt-1"
              style={{ color: theme.subtext }}
            >
              Version 5.6.0
            </Text>
          </View>

          {/* Content */}
          <ScrollView className="px-6 py-4">
            <View className="gap-4">
              {/* Company */}
              <View
                className="flex-row items-center rounded-xl p-4"
                style={{ backgroundColor: theme.background }}
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: "#2F364F" }}
                >
                  <MaterialIcons name="business" size={20} color="white" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm" style={{ color: theme.subtext }}>
                    Company
                  </Text>
                  <Text className="font-semibold" style={{ color: theme.text }}>
                    Probey
                  </Text>
                </View>
              </View>

              {/* Email */}
              <View
                className="flex-row items-center rounded-xl p-4"
                style={{ backgroundColor: theme.background }}
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: "#2F364F" }}
                >
                  <MaterialIcons name="email" size={20} color="white" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm" style={{ color: theme.subtext }}>
                    Contact
                  </Text>
                  <Text className="font-semibold" style={{ color: theme.text }}>
                    probey07@gmail.com
                  </Text>
                </View>
              </View>

              {/* Features */}
              <View
                className="rounded-xl p-4"
                style={{ backgroundColor: theme.background }}
              >
                <Text
                  className="font-semibold mb-3"
                  style={{ color: theme.text }}
                >
                  Features
                </Text>
                <View className="gap-2">
                  {[
                    "View and manage PDF documents",
                    "Scan documents with camera",
                    "Search and organize files",
                    "Star important documents",
                  ].map((feature, i) => (
                    <Text key={i} className="text-sm" style={{ color: theme.subtext }}>
                      • {feature}
                    </Text>
                  ))}
                </View>
              </View>
            </View>

            {/* Footer */}
            <View className="mt-6 items-center">
              <Text
                className="text-center text-xs leading-5"
                style={{ color: theme.subtext }}
              >
                Copyright © 2025 | Probey. All rights reserved.
                {"\n"}Made in India
              </Text>
            </View>
          </ScrollView>

          {/* Close Button */}
          <View className="px-6 pb-6">
            <TouchableOpacity
              className="w-full rounded-2xl py-4 items-center"
              style={{ backgroundColor: "#2F364F" }}
              onPress={onClose}
            >
              <Text className="text-white font-semibold text-base">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
