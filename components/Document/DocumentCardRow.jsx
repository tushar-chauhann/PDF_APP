import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentCardRow({
  item,
  darkMode,
  theme,
  navigation,
  menuData,
  openMenuAtPosition,
  closeMenu,
  iconRefs,
}) {
  const truncate42 = (text = "") => {
    if (text.length <= 42) return text;
    return text.slice(0, 42) + "...";
  };

  return (
    <View
      className="mb-3 rounded-full"
      style={{
        backgroundColor: darkMode ? theme.card : "#EDEDED",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        elevation: 2,
      }}
    >
      <View className="flex-row items-center justify-between px-5 py-3">
        <TouchableOpacity
          className="flex-row items-center flex-1"
          onPress={() => {
            if (item.status?.toLowerCase() === "received") {
              navigation.navigate("PDFViewer", {
                doc: {
                  ...item,
                  filePath: item.filePath || item.url || item.signedUrl,
                },
              });
            } else {
              navigation.navigate("DocumentDetail", {
                doc: item,
              });
            }
          }}
        >
          <View
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
            style={{ backgroundColor: darkMode ? "#fff" : "#2F364F" }}
          >
            <MaterialIcons
              name="description"
              size={20}
              color={darkMode ? "#2F364F" : "#fff"}
            />
          </View>

          <Text className="text-base font-medium" style={{ color: theme.text }}>
            {truncate42(item.fileName)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          ref={(r) => (iconRefs.current[item.id] = r)}
          onPress={() => {
            const ref = iconRefs.current[item.id];
            if (!ref) return;

            if (menuData?.id === item.id) {
              closeMenu();
              return;
            }

            ref.measureInWindow((x, y, width, height) => {
              openMenuAtPosition(item.id, item, {
                x,
                y,
                width,
                height,
              });
            });
          }}
        >
          <MaterialIcons name="more-horiz" size={22} color={theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
