// components/DocumentOptionsMenu.jsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  TextInput,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function DocumentOptionsMenu({
  menuData,
  menuPos,
  menuAnim,
  darkMode,
  theme,
  renamingId,
  renameText,
  setRenameText,
  saveRename,
  handleRename,
  handleDelete,
  handleStar,
  closeMenu,
  starred,
}) {
  if (!menuData) return null;

  const isRenaming = renamingId === menuData.item.id;

  return (
    <TouchableWithoutFeedback onPress={closeMenu}>
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.05)",
          opacity: menuAnim,
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            top: menuPos.top,
            right: 10,
            width: isRenaming ? 350 : 180,
            backgroundColor: theme.card,
            paddingVertical: 8,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          {isRenaming ? (
            <View className="p-3">
              <TextInput
                value={renameText}
                onChangeText={setRenameText}
                className="bg-gray-100 rounded-xl px-3 py-2"
                placeholder="Enter name"
                placeholderTextColor="#999"
                style={{ color: "#000" }} // Keep input text dark as bg is gray-100
              />
              <TouchableOpacity
                className="bg-blue-600 mt-3 p-2 rounded-xl"
                onPress={() => saveRename(menuData.item)}
              >
                <Text className="text-white text-center font-semibold">
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* RENAME */}
              <TouchableOpacity
                onPress={() => handleRename(menuData.item)}
                className="flex-row items-center px-4 py-3"
              >
                <MaterialIcons name="edit" size={20} color="#007AFF" />
                <Text className="ml-3 text-base" style={{ color: theme.text }}>Rename</Text>
              </TouchableOpacity>

              {/* DELETE */}
              <TouchableOpacity
                onPress={() => handleDelete(menuData.item)}
                className="flex-row items-center px-4 py-3"
              >
                <MaterialIcons name="delete" size={20} color="#FF3B30" />
                <Text className="ml-3 text-base" style={{ color: theme.text }}>Delete</Text>
              </TouchableOpacity>

              {/* STAR / UNSTAR */}
              <TouchableOpacity
                onPress={() => handleStar(menuData.item)}
                className="flex-row items-center px-4 py-3"
              >
                <MaterialIcons
                  name={
                    starred?.[menuData.item.id] ? "star" : "star-border"
                  }
                  size={20}
                  color="#FFB300"
                />
                <Text className="ml-3 text-base" style={{ color: theme.text }}>
                  {starred?.[menuData.item.id] ? "Unstar" : "Star"}
                </Text>
              </TouchableOpacity>

              {/* DETAILS */}
              <TouchableOpacity
                onPress={() => {
                  closeMenu();
                  menuData?.navigation?.navigate("DocumentDetail", {
                    doc: menuData.item,
                  });
                }}
                className="flex-row items-center px-4 py-3"
              >
                <MaterialIcons name="info" size={20} color={theme.text} />
                <Text className="ml-3 text-base" style={{ color: theme.text }}>Details</Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}
