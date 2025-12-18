import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function StampHistoryTab({
  filteredStampHistory,
  renderHistoryStampPreview,
  deleteFromHistory,
  onSave,
  onClose,
}) {
  return (
    <View className="mt-3">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="font-semibold text-lg text-black">Stamp History</Text>
        <Text className="text-sm text-gray-500">
          {filteredStampHistory.length} stamps
        </Text>
      </View>

      {filteredStampHistory.length === 0 ? (
        <View className="items-center py-8">
          <MaterialIcons name="history" size={48} color="#D1D5DB" />
          <Text className="text-gray-500 mt-2">No stamps in history</Text>
          <Text className="text-gray-400 text-sm">
            Create stamps to see them here
          </Text>
        </View>
      ) : (
        <View className="space-y-3">
          {filteredStampHistory.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                const historyItem = {
                  type: item.type,
                  subject: item.subject,
                  author: item.author,
                  color: item.color,
                  dateTime: item.dateTime,
                  stampStyle: item.stampStyle,
                };
                onSave(historyItem);
                onClose();
              }}
              className="bg-gray-50 rounded-lg p-3 active:bg-gray-100"
            >
              <View className="flex-row items-start mb-3 mr-3">
                <View className="mr-3 bg-white rounded-lg p-2 border border-gray-200">
                  {renderHistoryStampPreview(item)}
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center mb-1">
                    <Text
                      className="font-medium text-base mr-2"
                      style={{ color: item.color }}
                    >
                      {item.subject}
                    </Text>
                    <View
                      className={`px-2 py-1 rounded-full ${
                        item.stampStyle === "circle"
                          ? "bg-blue-100"
                          : "bg-green-100"
                      }`}
                    >
                      <Text
                        className={`text-xs font-medium ${
                          item.stampStyle === "circle"
                            ? "text-blue-600"
                            : "text-green-600"
                        }`}
                      >
                        {item.stampStyle === "circle" ? "Circle" : "Normal"}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-sm text-gray-600">By {item.author}</Text>
                  {item.dateTime && (
                    <Text className="text-xs text-gray-500">{item.dateTime}</Text>
                  )}
                  <Text className="text-xs text-blue-500 mt-1">
                    Tap to use on PDF
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    deleteFromHistory(item.id);
                  }}
                  className="p-2 bg-red-100 rounded ml-2 mt-11"
                >
                  <MaterialIcons name="delete" size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>

              <Text className="text-xs text-gray-400">
                Created {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
