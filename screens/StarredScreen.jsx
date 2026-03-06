import { useContext, useMemo, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StatusBar } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StarredScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { docs, starred, darkMode, theme } = useContext(AppContext);
  const [filteredDocs, setFilteredDocs] = useState([]);

  const starredDocs = useMemo(() => {
    return docs.filter((d) => starred[d.id]);
  }, [docs, starred]);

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
        title="Starred"
        onSearchResults={(results) => setFilteredDocs(results)}
        onSortResults={(sorted) => setFilteredDocs(sorted)}
      />

      <FlatList
        data={filteredDocs.length > 0 ? filteredDocs : starredDocs}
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
                    name="star"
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
              <MaterialIcons
                name="star-border"
                size={48}
                color={darkMode ? "#A1A1AA" : "#8E8E93"}
              />
            </View>
            <Text className="text-base" style={{ color: subTextColor }}>
              No starred documents
            </Text>
            <Text className="text-sm mt-1" style={{ color: subTextColor }}>
              Star documents to find them easily
            </Text>
          </View>
        }
      />
    </View>
  );
}
