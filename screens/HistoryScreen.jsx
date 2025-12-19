import { useContext, useMemo, useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { docs, darkMode, theme } = useContext(AppContext);
  const [filteredDocs, setFilteredDocs] = useState([]);

  const getDocTitle = (item) => {
  const name = item?.fileName || item?.name || "Untitled Document";
  return name.length > 42 ? name.slice(0, 42) + "..." : name;
};


  const historyData = useMemo(() => {
    return [...docs].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  }, [docs]);


  useEffect(() => {
    setFilteredDocs(historyData);
  }, [historyData]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown";
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  const backgroundColor = darkMode ? theme.background : "#F2F2F7";
  const cardColor = darkMode ? theme.card : "#FFFFFF";
  const borderColor = darkMode ? theme.border : "#E5E5EA";
  const titleColor = darkMode ? theme.text : "#000000";
  const subTextColor = darkMode ? "#A1A1AA" : "#6B7280";
  const iconColor = darkMode ? theme.icon : "#C6C6C8";

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Navbar
        title="History"
        onSearchResults={(results) => setFilteredDocs(results)}
        onSortResults={(sorted) => setFilteredDocs(sorted)}
      />

      <FlatList
        data={filteredDocs}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 80,
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl flex-row items-center"
            style={{
              backgroundColor: cardColor,
              borderColor,
              borderWidth: 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 3,
              elevation: 2,
            }}
            onPress={() => navigation.navigate("PDFViewer", { doc: item })}
          >
            <View
              className="w-12 h-12 rounded-xl items-center justify-center mr-3"
              style={{
                backgroundColor: darkMode ? "#3A3A3C" : "#E9D5FF",
              }}
            >
              <MaterialIcons
                name="history"
                size={24}
                color={darkMode ? "#BF5AF2" : "#AF52DE"}
              />
            </View>

            <View className="flex-1">
              <Text
                className="text-base font-medium"
                numberOfLines={1}
                style={{ color: titleColor }}
              >
                  {getDocTitle(item)}

              </Text>
              <Text className="text-sm mt-1" style={{ color: subTextColor }}>
                {formatDate(item.addedAt)} •{" "}
                {Math.round((item.size || 0) / 1024)} KB
              </Text>
            </View>

            <MaterialIcons name="chevron-right" size={20} color={iconColor} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View className="items-center mt-16">
            <View
              className="w-24 h-24 rounded-3xl items-center justify-center mb-4"
              style={{
                backgroundColor: darkMode ? theme.card : "#F2F2F7",
              }}
            >
              <MaterialIcons
                name="history"
                size={48}
                color={darkMode ? "#A1A1AA" : "#8E8E93"}
              />
            </View>
            <Text className="text-base" style={{ color: subTextColor }}>
              No history yet
            </Text>
            <Text className="text-sm mt-1" style={{ color: subTextColor }}>
              Your recent documents will appear here
            </Text>
          </View>
        }
      />
    </View>
  );
}
