import React, { useContext, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Animated,
  TouchableWithoutFeedback,
  Keyboard,
  ToastAndroid,
  StatusBar,
} from "react-native";
import { AppContext } from "../context/AppContext";
import Navbar from "../components/Navbar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { uploadPdfFile } from "../utils/api";

import DocumentRow from "../components/Home/DocumentRow";
import DocumentStatsCard from "../components/Home/DocumentStatsCard";
import DocumentTableHeader from "../components/Home/DocumentTableHeader";
import EmptyListMessage from "../components/Home/EmptyListMessage";
import FABGroup from "../components/Home/FABGroup";
import MainFAB from "../components/Home/MainFAB";
import MiniFAB from "../components/Home/MiniFAB";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import useDocuments from "../hooks/useDocuments";
import useUploadDocument from "../hooks/useUploadDocument";
import usePermissions from "../hooks/usePermissions";

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { darkMode, theme } = useContext(AppContext);

  const {
    loading,
    filteredDocs,
    setFilteredDocs,
    draftCount,
    sentCount,
    receivedCount,
    completedCount,
    fetchDocs,
  } = useDocuments();

  const { pickPdf, uploadCameraPdf } = useUploadDocument(fetchDocs);
  const { captureDocument } = usePermissions();

  const animation = useRef(new Animated.Value(0)).current;
  const [fabOpen, setFabOpen] = React.useState(false);

  const tabBarHeight = useBottomTabBarHeight();

  const toggleFab = () => {
    const toValue = fabOpen ? 0 : 1;
    Animated.timing(animation, {
      toValue,
      duration: 400,
      useNativeDriver: true,
    }).start();
    setFabOpen(!fabOpen);
  };

  const rotation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  const opacity = animation.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.3, 1],
  });

  // FAB animation distances (UI only)
  const button1Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const button2Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -60],
  });

  const button3Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -110],
  });

  // Refresh documents when Home screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", fetchDocs);
    return unsubscribe;
  }, [navigation]);

  // Google Drive picker
  const pickFromDrive = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      let safeUri = file.uri;

      if (file.uri.startsWith("content://")) {
        const newPath = FileSystem.cacheDirectory + `drive_${Date.now()}.pdf`;
        await FileSystem.copyAsync({ from: file.uri, to: newPath });
        safeUri = newPath;
      }

      await uploadPdfFile(safeUri, file.name);
      ToastAndroid.show("Drive PDF Uploaded ☁️", ToastAndroid.SHORT);
      fetchDocs();
    } catch (err) {
      console.log("Drive picker error:", err);
      ToastAndroid.show("Drive Upload Failed ❌", ToastAndroid.SHORT);
    }
  };

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: theme.background,
        paddingTop: insets.top,
        paddingBottom: 0,
      }}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <Navbar
        title="Dashboard"
        onSearchResults={setFilteredDocs}
        onSortResults={(sorted) => setFilteredDocs(sorted)}
      />

      <TouchableWithoutFeedback
        onPress={() => {
          if (fabOpen) {
            Animated.timing(animation, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }).start();
            setFabOpen(false);
          }
          Keyboard.dismiss();
        }}
      >
        <View>
          {/* Stats Cards */}
          <View className="flex-row flex-wrap justify-between mt-6 mb-0 px-4 space-y-3">
            {[
              {
                icon: "insert-drive-file",
                title: "Draft Document",
                count: draftCount,
              },
              { icon: "send", title: "Sent Document", count: sentCount },
              {
                icon: "inbox",
                title: "Received Document",
                count: receivedCount,
              },
              {
                icon: "check-circle",
                title: "Completed Document",
                count: completedCount,
              },
            ].map((card, i) => (
              <DocumentStatsCard
                key={i}
                icon={card.icon}
                title={card.title}
                count={card.count}
                theme={theme}
                onPress={() =>
                  navigation.navigate("Documents", {
                    autoFilter: card.title.includes("Draft")
                      ? "Draft"
                      : card.title.includes("Sent")
                        ? "Sent"
                        : card.title.includes("Received")
                          ? "Received"
                          : "Completed",
                    autoTitle: card.title,
                  })
                }
              />
            ))}
          </View>

          <Text
            className="text-[16px] font-semibold mt-3 mb-2 px-4"
            style={{ color: theme.text }}
          >
            Recent Document Activity
          </Text>

          <DocumentTableHeader theme={theme} />
        </View>
      </TouchableWithoutFeedback>

      {/* Document List */}
      <View
        className="flex-1 rounded-2xl border mx-4 mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        {loading ? (
          <ActivityIndicator className="mt-4" color={theme.text} />
        ) : (
          <FlatList
            data={filteredDocs}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 100 }}
            renderItem={({ item }) => (
              <DocumentRow
                item={item}
                theme={theme}
                darkMode={darkMode}
                navigation={navigation}
              />
            )}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<EmptyListMessage theme={theme} />}
          />
        )}
      </View>

      <FABGroup bottom={tabBarHeight}>
        <MiniFAB
          animationStyle={{
            opacity,
            transform: [{ translateY: button3Translate }],
          }}
          bgColor="#FF3B30"
          icon="photo-camera"
          onPress={() => captureDocument(uploadCameraPdf)}
        />

        <MiniFAB
          animationStyle={{
            opacity,
            transform: [{ translateY: button2Translate }],
          }}
          bgColor="#007AFF"
          icon="folder-open"
          onPress={pickPdf}
        />

        <MiniFAB
          animationStyle={{
            opacity,
            transform: [{ translateY: button1Translate }],
          }}
          bgColor="#34D399"
          icon="cloud"
          onPress={pickFromDrive}
        />

        <MainFAB rotation={rotation} onPress={toggleFab} />
      </FABGroup>
    </View>
  );
}
