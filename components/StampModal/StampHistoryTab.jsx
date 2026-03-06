import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import StampPreview from "./StampPreview";

export default function StampHistoryTab({
    filteredStampHistory,
    deleteFromHistory,
    onSave,
    onClose,
    getTextSize,
    theme = {}
}) {
    return (
        <View className="mt-3">
            <View className="flex-row justify-between items-center mb-4">
                <Text className="font-semibold text-lg" style={{ color: theme.text }}>
                    Stamp History
                </Text>
                <Text className="text-sm" style={{ color: theme.subtext }}>
                    {filteredStampHistory.length} stamps
                </Text>
            </View>

            {filteredStampHistory.length === 0 ? (
                <View className="items-center py-8">
                    <MaterialIcons name="history" size={48} color={theme.subtext || "#D1D5DB"} />
                    <Text className="mt-2" style={{ color: theme.subtext }}>
                        No stamps in history
                    </Text>
                    <Text className="text-sm" style={{ color: theme.subtext }}>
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
                            className="rounded-lg p-3"
                            style={{ backgroundColor: theme.background }}
                        >
                            <View className="flex-row items-start mb-3 mr-3">
                                <View className="mr-3 rounded-lg p-2 border" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                                    <StampPreview
                                        type={item.stampStyle}
                                        subject={item.subject}
                                        author={item.author}
                                        color={item.color}
                                        dateTime={item.dateTime}
                                        scale={0.3}
                                        getTextSize={getTextSize}
                                        theme={theme}
                                    />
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
                                            className="px-2 py-1 rounded-full"
                                            style={{
                                                backgroundColor: item.stampStyle === "circle" ? (theme.secondary + "15") : (theme.primary + "15")
                                            }}
                                        >
                                            <Text
                                                className="text-xs font-medium"
                                                style={{
                                                    color: item.stampStyle === "circle" ? theme.secondary : theme.primary
                                                }}
                                            >
                                                {item.stampStyle === "circle"
                                                    ? "Circle"
                                                    : "Normal"}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text className="text-sm" style={{ color: theme.text }}>
                                        By {item.author}
                                    </Text>
                                    {item.dateTime && (
                                        <Text className="text-xs" style={{ color: theme.subtext }}>
                                            {item.dateTime}
                                        </Text>
                                    )}
                                    <Text className="text-xs mt-1" style={{ color: theme.secondary || "#3B82F6" }}>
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
                                    <MaterialIcons
                                        name="delete"
                                        size={16}
                                        color="#EF4444"
                                    />
                                </TouchableOpacity>
                            </View>
                            <Text className="text-xs" style={{ color: theme.subtext }}>
                                Created{" "}
                                {new Date(item.createdAt).toLocaleDateString()}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
}
