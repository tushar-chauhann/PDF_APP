import { Modal, View, Text, TouchableOpacity, ScrollView } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function AboutModal({ visible, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    > 
      <View className="flex-1 items-center justify-center bg-black/50 px-4">
        <View
          className="w-full max-w-sm rounded-3xl bg-white overflow-hidden"
          style={{ backgroundColor: "#F2F2F7" }}
        >
          {/* Header */}
          <View className="bg-white px-6 py-6 items-center border-b border-gray-100">
            <View
              className="w-16 h-16 rounded-2xl bg-blue-500 items-center justify-center mb-4"
              style={{ backgroundColor: "#007AFF" }}
            >
              <MaterialIcons name="picture-as-pdf" size={32} color="white" />
            </View>  
            <Text className="text-black text-xl font-bold">PDFReader</Text>
            <Text className="text-gray-500 text-sm mt-1">Version 5.6.0</Text>
          </View>

          {/* Content */}
          <ScrollView className="px-6 py-4">
            <View className="gap-4">
              {/* Company */}
              <View className="flex-row items-center bg-white rounded-xl p-4">
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="business" size={20} color="#007AFF" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-500 text-sm">Company</Text>
                  <Text className="text-black font-semibold">Probey</Text>
                </View>
              </View>

              {/* Email */}
              <View className="flex-row items-center bg-white rounded-xl p-4">
                <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                  <MaterialIcons name="email" size={20} color="#34C759" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-500 text-sm">Contact</Text>
                  <Text className="text-black font-semibold">
                    probey07@gmail.com
                  </Text>
                </View>
              </View>

              {/* Features */}
              <View className="bg-white rounded-xl p-4">
                <Text className="text-black font-semibold mb-3">Features</Text>
                <View className="gap-2">
                  <Text className="text-gray-600 text-sm">
                    • View and manage PDF documents
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    • Scan documents with camera
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    • Search and organize files
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    • Star important documents
                  </Text>
                </View>
              </View>
            </View>

            {/* Footer */}
            <View className="mt-6 items-center">
              <Text className="text-center text-xs text-gray-500 leading-5">
                Copyright © 2025 | Probey. All rights reserved.
                {"\n"}Made with ❤️ from India
              </Text>
            </View>
          </ScrollView>

          {/* Close Button */}
          <View className="px-6 pb-6">
            <TouchableOpacity
              className="w-full rounded-2xl py-4 items-center"
              style={{ backgroundColor: "#007AFF" }}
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
