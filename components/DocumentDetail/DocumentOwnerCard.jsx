import React, { useContext, useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../../context/AppContext";
import { getProfile } from "../../utils/api";
import { API_BASE_URL } from "@env";

export default function DocumentOwnerCard({ uploaderName }) {
  const { theme } = useContext(AppContext);
  const [profileName, setProfileName] = useState(uploaderName || "User");
  const [profilePhoto, setProfilePhoto] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getProfile();
        if (data?.name) setProfileName(data.name);
        if (data?.photo) {
          setProfilePhoto(`${API_BASE_URL.replace(/\/$/, "")}${data.photo}`);
        }
      } catch (error) {
        console.log("Failed to fetch profile for card:", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <View
      className="w-full rounded-xl px-3 py-3 mb-4"
      style={{
        borderColor: theme.border,
        borderWidth: 1,
        backgroundColor: theme.card,
      }}
    >
      <View className="flex-row items-center">
        <Image
          source={{ uri: profilePhoto || "https://i.pravatar.cc/200" }}
          className="w-12 h-12 rounded-full"
        />

        <View className="ml-3 flex-1">
          <Text className="text-[16px] font-semibold" style={{ color: theme.text }}>
            {profileName}
          </Text>
          <Text className="text-[12px]" style={{ color: theme.subtext || "#666" }}>
            Owner
          </Text>
        </View>

        <TouchableOpacity className="p-2">
          <MaterialIcons name="more-vert" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
