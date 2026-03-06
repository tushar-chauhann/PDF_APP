// components/FilenameInputModal.jsx
import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
} from "react-native";

export default function FilenameInputModal({
  visible,
  filename,
  onChange,
  onCancel,
  onSave,
  disabled,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden p-6">
          
          <Text className="text-xl font-bold text-center text-gray-900 mb-2">
            Save PDF As
          </Text>
          <Text className="text-gray-500 text-center mb-4">
            Enter a filename for your document
          </Text>

          <TextInput
            className="border border-gray-300 rounded-lg p-3 mb-4 text-black"
            value={filename}
            onChangeText={onChange}
            placeholder="Enter filename"
            autoFocus
          />

          <View className="flex-row justify-between">
            <TouchableOpacity
              className="py-3 px-6 rounded-lg bg-gray-200"
              onPress={onCancel}
              disabled={disabled}
            >
              <Text className="text-gray-800 font-medium">Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="py-3 px-6 rounded-lg bg-purple-600"
              onPress={onSave}
              disabled={disabled || !filename.trim()}
            >
              <Text className="text-white font-medium">Save</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}
