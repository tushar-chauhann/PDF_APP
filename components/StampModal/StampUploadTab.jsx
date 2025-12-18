import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

export default function StampUploadTab({
  uploadedStamps,
  pickImage,
  deleteUploadedStamp,
  handleUploadedStampClick,
}) {
  return (
    <View className="mt-3">
      <View className="items-center mb-4">
        <TouchableOpacity
          onPress={pickImage}
          className="px-6 py-3 bg-blue-500 rounded-lg flex-row items-center space-x-2"
        >
          <Ionicons name="add" size={20} color="white" />
          <Text className="text-white font-semibold">Add Image</Text>
        </TouchableOpacity>
      </View>

      {uploadedStamps.length > 0 && (
        <View>
          <Text className="font-semibold mb-2 text-black">
            Uploaded Stamps ({uploadedStamps.length})
          </Text>
          <View className="space-y-3">
            {uploadedStamps.map((stamp, index) => (
              <TouchableOpacity
                key={stamp.id}
                onPress={() => handleUploadedStampClick(stamp)}
                className="flex-row items-center bg-gray-50 rounded-lg p-3 active:bg-gray-100"
              >
                <Image
                  source={{ uri: stamp.uri }}
                  className="w-16 h-8 rounded mr-3"
                  resizeMode="contain"
                />
                <View className="flex-1">
                  <Text className="text-sm font-medium text-black">
                    Stamp {index + 1}
                  </Text>
                  <Text className="text-xs text-gray-500">Tap to use on PDF</Text>
                </View>
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    deleteUploadedStamp(stamp.id);
                  }}
                  className="p-2"
                >
                  <MaterialIcons name="delete" size={20} color="#EF4444" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
