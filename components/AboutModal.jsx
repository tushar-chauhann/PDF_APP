import { Modal, View, Text, TouchableOpacity, ScrollView } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";

export default function AboutModal({ visible, onClose }) {
  const { theme, darkMode } = useContext(AppContext);

  const cardBg = theme.card;
  const bg = theme.background;
  const text = theme.text;
  const subtext = theme.subtext;
  const border = theme.border;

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
          style={{ backgroundColor: bg }}
        >
          {/* Header */}
          <View
            className="px-6 py-6 items-center border-b"
            style={{ backgroundColor: cardBg, borderColor: border }}
          >
            <View
              className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
              style={{ backgroundColor: "#007AFF" }}
            >
              <MaterialIcons name="picture-as-pdf" size={32} color="white" />
            </View>

            <Text
              className="text-xl font-bold"
              style={{ color: text }}
            >
              PDFReader
            </Text>

            <Text
              className="text-sm mt-1"
              style={{ color: subtext }}
            >
              Version 5.6.0
            </Text>
          </View>

          {/* Content */}
          <ScrollView className="px-6 py-4">
            <View className="gap-4">
              <View
                className="flex-row items-center rounded-xl p-4"
                style={{ backgroundColor: cardBg }}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="business" size={20} color="#007AFF" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm" style={{ color: subtext }}>
                    Company
                  </Text>
                  <Text className="font-semibold" style={{ color: text }}>
                    Probey
                  </Text>
                </View>
              </View>

              <View
                className="flex-row items-center rounded-xl p-4"
                style={{ backgroundColor: cardBg }}
              >
                <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                  <MaterialIcons name="email" size={20} color="#34C759" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm" style={{ color: subtext }}>
                    Contact
                  </Text>
                  <Text className="font-semibold" style={{ color: text }}>
                    probey07@gmail.com
                  </Text>
                </View>
              </View>

              <View
                className="rounded-xl p-4"
                style={{ backgroundColor: cardBg }}
              >
                <Text
                  className="font-semibold mb-3"
                  style={{ color: text }}
                >
                  Features
                </Text>

                <View className="gap-2">
                  <Text className="text-sm" style={{ color: subtext }}>
                    • View and manage PDF documents
                  </Text>
                  <Text className="text-sm" style={{ color: subtext }}>
                    • Scan documents with camera
                  </Text>
                  <Text className="text-sm" style={{ color: subtext }}>
                    • Search and organize files
                  </Text>
                  <Text className="text-sm" style={{ color: subtext }}>
                    • Star important documents
                  </Text>
                </View>
              </View>
            </View>

            <View className="mt-6 items-center">
              <Text
                className="text-center text-xs leading-5"
                style={{ color: subtext }}
              >
                Copyright © 2025 | Probey. All rights reserved.
                {"\n"}Made India
              </Text>
            </View>
          </ScrollView>

          <View className="px-6 pb-6">
            <TouchableOpacity
              className="w-full rounded-2xl py-4 items-center"
              style={{ backgroundColor: "#007AFF" }}
              onPress={onClose}
            >
              <Text className="text-white font-semibold text-base">
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
