// components/SaveOptionsModal.jsx
import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function SaveOptionsModal({
  visible,
  onClose,
  onShare,
  onPrint,
  onSaveWithFilename,
  disabled,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden">

          <View className="p-6">
            <Text className="text-xl font-bold text-center text-gray-900 mb-2">
              Save Document
            </Text>
            <Text className="text-gray-500 text-center mb-6">
              Choose how you want to save your signed document
            </Text>

            {/* Share */}
            <TouchableOpacity
              className="flex-row items-center py-4 border-b border-gray-100"
              onPress={onShare}
              disabled={disabled}
            >
              <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                <MaterialIcons name="share" size={22} color="#2563eb" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-medium">Share</Text>
                <Text className="text-gray-500 text-sm">Send via apps</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
            </TouchableOpacity>

            {/* Print */}
            <TouchableOpacity
              className="flex-row items-center py-4 border-b border-gray-100"
              onPress={onPrint}
              disabled={disabled}
            >
              <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                <MaterialIcons name="print" size={22} color="#059669" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-medium">Print</Text>
                <Text className="text-gray-500 text-sm">Print document</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
            </TouchableOpacity>

            {/* Save With Filename */}
            <TouchableOpacity
              className="flex-row items-center py-4"
              onPress={onSaveWithFilename}
              disabled={disabled}
            >
              <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center mr-3">
                <MaterialIcons name="save" size={22} color="#7c3aed" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-medium">
                  Save to Device
                </Text>
                <Text className="text-gray-500 text-sm">Save as PDF</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <View className="border-t border-gray-200">
            <TouchableOpacity
              className="py-4"
              onPress={onClose}
              disabled={disabled}
            >
              <Text className="text-center text-gray-500 font-medium">
                Cancel
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}
