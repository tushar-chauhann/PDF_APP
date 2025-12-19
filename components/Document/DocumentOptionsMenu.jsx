import React, { useContext } from "react";
import {
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  TextInput,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../../context/AppContext";
import AppText from "../AppText";
import AppView from "../AppView";

export default function DocumentOptionsMenu({
  menuData,
  menuPos,
  menuAnim,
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
  const { theme } = useContext(AppContext);

  if (!menuData) return null;

  const isRenaming = renamingId === menuData.item.id;

  return (
    <TouchableWithoutFeedback onPress={closeMenu}>
      <AppView
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "transparent",
        }}
      >
        {/* 🔹 OVERLAY (opacity ONLY here) */}
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.3)",
            opacity: menuAnim,
          }}
        />

        {/* 🔹 MENU (NO opacity here) */}
        <Animated.View
          style={{
            position: "absolute",
            top: menuPos.top,
            left: menuPos.left,
            width: isRenaming ? 350 : 200,
            backgroundColor: theme.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.border,
            paddingVertical: 6,
          }}
        >
          {isRenaming ? (
            <AppView
              style={{
                padding: 12,
                backgroundColor: "transparent",
              }}
            >
              <TextInput
                value={renameText}
                onChangeText={setRenameText}
                placeholder="Enter name"
                placeholderTextColor={theme.subtext}
                style={{
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              />

              <TouchableOpacity
                onPress={() => saveRename(menuData.item)}
                style={{
                  backgroundColor: theme.primary,
                  marginTop: 12,
                  paddingVertical: 10,
                  borderRadius: 12,
                }}
              >
                <AppText
                  style={{
                    textAlign: "center",
                    fontWeight: "600",
                    color: theme.buttonText,
                  }}
                >
                  Save
                </AppText>
              </TouchableOpacity>
            </AppView>
          ) : (
            <>
              {/* Rename */}
              <TouchableOpacity
                onPress={() => handleRename(menuData.item)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 12,
                }}
              >
                <MaterialIcons
                  name="edit"
                  size={20}
                  color={theme.primary}
                />
                <AppText style={{ marginLeft: 12 }}>
                  Rename
                </AppText>
              </TouchableOpacity>

              {/* Delete */}
              <TouchableOpacity
                onPress={() => handleDelete(menuData.item)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 12,
                }}
              >
                <MaterialIcons
                  name="delete"
                  size={20}
                  color={theme.danger}
                />
                <AppText style={{ marginLeft: 12 }}>
                  Delete
                </AppText>
              </TouchableOpacity>

              {/* Star */}
              <TouchableOpacity
                onPress={() => handleStar(menuData.item)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 12,
                }}
              >
                <MaterialIcons
                  name={
                    starred?.[menuData.item.id]
                      ? "star"
                      : "star-border"
                  }
                  size={20}
                  color={theme.warning}
                />
                <AppText style={{ marginLeft: 12 }}>
                  {starred?.[menuData.item.id] ? "Unstar" : "Star"}
                </AppText>
              </TouchableOpacity>

              {/* Details */}
              <TouchableOpacity
                onPress={() => {
                  closeMenu();
                  menuData?.navigation?.navigate("DocumentDetail", {
                    doc: menuData.item,
                  });
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 12,
                }}
              >
                <MaterialIcons
                  name="info"
                  size={20}
                  color={theme.icon}
                />
                <AppText style={{ marginLeft: 12 }}>
                  Details
                </AppText>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </AppView>
    </TouchableWithoutFeedback>
  );
}
