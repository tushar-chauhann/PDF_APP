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

          <Text
            className="text-base font-medium"
            style={{ color: theme.text }}
            numberOfLines={1}
          >
            {item.fileName}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          ref={(r) => (iconRefs.current[item.id] = r)}
          onPress={() =>
            menuData?.id === item.id
              ? closeMenu()
              : openMenuAtPosition(item.id, item)
          }
        >
          <MaterialIcons name="more-horiz" size={22} color={theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
