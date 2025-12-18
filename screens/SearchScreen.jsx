import { useContext, useMemo, useState, useEffect } from "react";
import {
  View,
  TextInput,
  FlatList,
  Text,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";

export default function SearchScreen({ navigation }) {
  const { docs } = useContext(AppContext);
  const [q, setQ] = useState("");

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      navigation.goBack();
      return true;
    });
    return () => sub.remove();
  }, [navigation]);

  const results = useMemo(
    () => docs.filter((d) => d.name.toLowerCase().includes(q.toLowerCase())),
    [q, docs]
  );

  return (
    <View className="flex-1" style={{ backgroundColor: "#F2F2F7" }}>
      <View className="w-full flex-row items-center gap-x-3 px-4 py-3 mt-11 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="p-2 rounded-full"
        >
          <MaterialIcons name="arrow-back-ios" size={20} color="#007AFF" />
        </TouchableOpacity>
        <View className="flex-1 bg-gray-100 rounded-2xl px-4 py-3 flex-row items-center">
          <MaterialIcons name="search" size={20} color="#8E8E93" />
          <TextInput
            autoFocus
            placeholder="Search documents..."
            placeholderTextColor="#8E8E93"
            value={q}
            onChangeText={(text) => {
              // Remove emojis and special characters
              const cleanText = text.replace(/[^\w\s.-]/g, "");
              setQ(cleanText);
            }}
            className="flex-1 text-black text-base ml-2"
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ("")}>
              <MaterialIcons name="clear" size={20} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            className="mb-3 p-4 rounded-2xl bg-white border border-gray-100 flex-row items-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 3,
              elevation: 2,
            }}
            onPress={() => navigation.replace("PDFViewer", { doc: item })}
          >
            <View className="w-12 h-12 rounded-xl bg-red-100 items-center justify-center mr-3">
              <MaterialIcons name="picture-as-pdf" size={24} color="#FF3B30" />
            </View>
            <View className="flex-1">
              <Text className="text-black text-base font-medium">
                {item.name}
              </Text>
              <Text className="text-gray-500 text-sm mt-1">
                {Math.round((item.size || 0) / 1024)} KB
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View className="items-center mt-16">
            <View className="w-24 h-24 rounded-3xl bg-gray-100 items-center justify-center mb-4">
              <MaterialIcons name="search-off" size={48} color="#8E8E93" />
            </View>
            <Text className="text-gray-500 text-base">
              {q ? "No results found" : "Start typing to search"}
            </Text>
            {q && (
              <Text className="text-gray-400 text-sm mt-1">
                Try different keywords
              </Text>
            )}
          </View>
        }
      />
    </View>
  );
}
