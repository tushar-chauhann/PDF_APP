import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function StampStyleSelector({ stampStyle, setStampStyle, theme = {} }) {
    return (
        <View>
            <Text className="mt-3 mb-1 font-semibold" style={{ color: theme.text }}>
                Stamp Style
            </Text>
            <View className="flex-row space-x-3 mb-3">
                <TouchableOpacity
                    onPress={() => setStampStyle("normal")}
                    className="flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2"
                    style={{
                        borderColor: stampStyle === "normal" ? theme.secondary : theme.border,
                        backgroundColor: stampStyle === "normal" ? (theme.secondary + "10") : theme.background
                    }}
                >
                    <MaterialIcons
                        name="crop-landscape"
                        size={20}
                        color={stampStyle === "normal" ? theme.secondary : theme.subtext}
                    />
                    <Text
                        className="font-semibold"
                        style={{ color: stampStyle === "normal" ? theme.secondary : theme.text }}
                    >
                        Normal
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setStampStyle("circle")}
                    className="flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2"
                    style={{
                        borderColor: stampStyle === "circle" ? theme.secondary : theme.border,
                        backgroundColor: stampStyle === "circle" ? (theme.secondary + "10") : theme.background
                    }}
                >
                    <MaterialIcons
                        name="radio-button-unchecked"
                        size={20}
                        color={stampStyle === "circle" ? theme.secondary : theme.subtext}
                    />
                    <Text
                        className="font-semibold"
                        style={{ color: stampStyle === "circle" ? theme.secondary : theme.text }}
                    >
                        Circle
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
