// components/CustomAlert.jsx
import React from "react";
import { Modal, View, Text, TouchableOpacity } from "react-native";

export default function CustomAlert({
  visible,
  title,
  message,
  onCancel,
  onOk,
  theme = {},
}) {
  if (!visible) return null;

  // fallback primary color (same deep navy used in your tab bar)
  const primary = theme.primary || theme.accent || "#2F364F";
  const cardBg = theme.card || "#FFFFFF";
  const textColor = theme.text || "#111";
  const subText = theme.subtext || "#666";

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.4)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 30,
        }}
      >
        <View
          style={{
            width: "100%",
            backgroundColor: cardBg,
            padding: 18,
            borderRadius: 14,
            elevation: 12,
            shadowColor: "#000",
            shadowOpacity: 0.15,
            shadowRadius: 10,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: textColor,
              marginBottom: 8,
            }}
          >
            {title}
          </Text>

          <Text
            style={{
              fontSize: 14,
              color: subText,
              marginBottom: 18,
              lineHeight: 20,
            }}
          >
            {message}
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <TouchableOpacity onPress={onCancel} style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
              <Text style={{ color: primary, fontSize: 15 }}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onOk}
              style={{
                backgroundColor: primary,
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 10,
                marginLeft: 10,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 15, fontWeight: "600" }}>
                OK
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
