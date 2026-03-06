import { View, Text, TouchableOpacity, TextInput } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DateTimeSelector({
    dateTimeOption,
    setDateTimeOption,
    showDropdown,
    setShowDropdown,
    showCustomInput,
    setShowCustomInput,
    customDateText,
    customTime,
    dateTimeOptions,
    handleDateInput,
    handleTimeInput,
    theme = {}
}) {
    return (
        <View>
            <Text className="mt-3 mb-1 font-semibold" style={{ color: theme.text }}>
                Date & Time
            </Text>
            <View className="relative">
                <TouchableOpacity
                    onPress={() => setShowDropdown(!showDropdown)}
                    className="border rounded-lg px-3 py-2 flex-row justify-between items-center"
                    style={{
                        borderColor: theme.border,
                        backgroundColor: theme.background
                    }}
                >
                    <Text style={{ color: theme.text }}>
                        {
                            dateTimeOptions.find(
                                (o) => o.key === dateTimeOption
                            )?.label
                        }
                    </Text>
                    <MaterialIcons
                        name="keyboard-arrow-down"
                        size={20}
                        color={theme.subtext || "#6B7280"}
                    />
                </TouchableOpacity>

                {/* Dropdown overlay - Positioned relative to the input */}
                {showDropdown && (
                    <View
                        className="absolute top-full left-0 right-0 mt-1 z-50 border rounded-lg shadow-lg"
                        style={{
                            backgroundColor: theme.card,
                            borderColor: theme.border
                        }}
                    >
                        {dateTimeOptions.map((option) => (
                            <TouchableOpacity
                                key={option.key}
                                onPress={() => {
                                    setDateTimeOption(option.key);
                                    setShowCustomInput(option.key === "custom");
                                    setShowDropdown(false);
                                }}
                                className="px-3 py-2"
                                style={{
                                    backgroundColor: dateTimeOption === option.key ? (theme.secondary + "20") : theme.card
                                }}
                            >
                                <Text style={{ color: theme.text }}>{option.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            {/* Custom Date & Time */}
            {showCustomInput && (
                <View className="mt-2">
                    <TextInput
                        value={customDateText}
                        onChangeText={handleDateInput}
                        placeholder="MM/DD/YYYY"
                        placeholderTextColor={theme.subtext || "#9CA3AF"}
                        keyboardType="numeric"
                        className="border rounded-lg px-3 py-2 mb-2"
                        style={{
                            borderColor: theme.border,
                            color: theme.text,
                            backgroundColor: theme.background
                        }}
                    />
                    <TextInput
                        value={customTime}
                        onChangeText={handleTimeInput}
                        placeholder="HH:MM AM/PM"
                        placeholderTextColor={theme.subtext || "#9CA3AF"}
                        keyboardType="numeric"
                        className="border rounded-lg px-3 py-2"
                        style={{
                            borderColor: theme.border,
                            color: theme.text,
                            backgroundColor: theme.background
                        }}
                    />
                </View>
            )}
        </View>
    );
}
