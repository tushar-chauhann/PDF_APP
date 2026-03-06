import { View, Text, TouchableOpacity } from "react-native";

export default function StampColorPicker({ color, setColor, theme = {} }) {
    const colors = ["black", "#FF0000", "#0000FF", "#008000", "#800080"];

    return (
        <View className="flex-row items-center mt-3">
            <Text className="text-xs font-semibold mr-2" style={{ color: theme.text }}>
                Color:
            </Text>
            {colors.map((c) => (
                <TouchableOpacity
                    key={c}
                    onPress={() => setColor(c)}
                    className="w-7 h-7 rounded-full mr-2"
                    style={{
                        backgroundColor: c,
                        borderColor: color === c ? theme.secondary : theme.border,
                        borderWidth: color === c ? 2 : 1,
                    }}
                />
            ))}
        </View>
    );
}
