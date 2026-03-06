import { useContext, useMemo, useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StatusBar } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { docs, darkMode, theme } = useContext(AppContext);
  const [filteredDocs, setFilteredDocs] = useState([]);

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

  const backgroundColor = darkMode ? theme.background : "#FFFFFF";
  const cardColor = darkMode ? theme.card : "#FFFFFF";
  const borderColor = darkMode ? theme.border : "#E5E5EA";
  const titleColor = darkMode ? theme.text : "#000000";
  const subTextColor = darkMode ? "#A1A1AA" : "#6B7280";
  const iconColor = darkMode ? theme.icon : "#C6C6C8";

  return (
    <View className="flex-1" style={{ backgroundColor, paddingBottom: insets.bottom }}>
      {/* Explicit Status Bar Background */}
      <View style={{ height: insets.top, backgroundColor: "#24293D" }} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="#24293D"
      />

      <Navbar
        title="History"
        onSearchResults={(results) => setFilteredDocs(results)}
        onSortResults={(sorted) => setFilteredDocs(sorted)}
      />

      <FlatList
        data={filteredDocs}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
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
                onPress={() =>
                  navigation.navigate("PDFViewer", {
                    doc: {
                      ...item,
                      filePath: item.filePath || item.url || item.signedUrl,
                    },
                  })
                }
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: darkMode ? "#fff" : "#2F364F" }}
                >
                  <MaterialIcons
                    name="history"
                    size={20}
                    color={darkMode ? "#2F364F" : "#fff"}
                  />
                </View>

                <Text
                  className="text-base font-medium"
                  style={{ color: theme.text }}
                >
                  {(item.name || item.fileName || "Untitled")?.length > 20
                    ? (item.name || item.fileName || "Untitled").slice(0, 20) + "..."
                    : (item.name || item.fileName || "Untitled")}
                </Text>
              </TouchableOpacity>

              <MaterialIcons name="chevron-right" size={20} color={theme.text} />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center mt-16">
            <View
              className="w-24 h-24 rounded-3xl items-center justify-center mb-4"
              style={{
                backgroundColor: darkMode ? theme.card : "#F2F2F7",
              }}
            >
              <Image
                source={require("../assets/history_icon.png")}
                style={{
                  width: 48,
                  height: 48,
                  tintColor: darkMode ? "#FFFFFF" : "#000000"
                }}
                resizeMode="contain"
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
