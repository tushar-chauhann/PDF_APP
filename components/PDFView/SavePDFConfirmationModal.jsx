// components/modals/SavePDFConfirmationModal.jsx
import React from "react";
import { View, Text, TouchableOpacity, Modal, ActivityIndicator } from "react-native";

export default function SavePDFConfirmationModal({
  visible,
  setVisible,
  isSaving,
  savePdfWithSignatures,
}) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setVisible(false)}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white p-5 rounded-lg w-80">
          <Text className="text-lg font-bold mb-4 text-center">Save PDF?</Text>
          <Text className="text-gray-600 mb-6 text-center">
            Do you want to save this PDF to your device?
          </Text>

          <View className="flex-row justify-between">
            <TouchableOpacity
              onPress={() => setVisible(false)}
              className="bg-gray-300 py-3 px-6 rounded flex-1 mr-2"
              disabled={isSaving}
            >
              <Text className="text-center font-bold">Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={savePdfWithSignatures}
              className="bg-blue-600 py-3 px-6 rounded flex-1 ml-2"
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold">
                  Yes, Save
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
