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
  useWindowDimensions,
} from "react-native";
import { AppContext } from "../context/AppContext";
import Navbar from "../components/Navbar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* UI Components */
import DocumentRow from "../components/Home/DocumentRow";
import DocumentStatsCard from "../components/Home/DocumentStatsCard";
import DocumentTableHeader from "../components/Home/DocumentTableHeader";
import EmptyListMessage from "../components/Home/EmptyListMessage";
import FABGroup from "../components/Home/FABGroup";
import MainFAB from "../components/Home/MainFAB";
import MiniFAB from "../components/Home/MiniFAB";

/* Hooks */
import useDocuments from "../hooks/useDocuments";
import useUploadDocument from "../hooks/useUploadDocument";
import usePermissions from "../hooks/usePermissions";

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { darkMode, theme } = useContext(AppContext);

  /* ---------------------------------------------
     CUSTOM HOOKS
  --------------------------------------------- */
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

  const { pickPdf, pickFromDrive, uploadCameraPdf } = useUploadDocument(fetchDocs);
  const { captureDocument } = usePermissions();

  /* ---------------------------------------------
     FAB ANIMATIONS
  --------------------------------------------- */
  const animation = useRef(new Animated.Value(0)).current;
  const [fabOpen, setFabOpen] = React.useState(false);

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

  const button1Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const button2Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -70],
  });
  const button3Translate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -120],
  });

  /* ---------------------------------------------
     RESPONSIVE GRID CALCULATION
  --------------------------------------------- */
  const { width } = useWindowDimensions();
  const numColumns = width > 700 ? 4 : (width > 500 ? 3 : 2);
  const cardGap = 12;
  const paddingX = 16;
  const cardWidth = (width - paddingX * 2 - (numColumns - 1) * cardGap) / numColumns;

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: theme.background,
        paddingBottom: insets.bottom,
      }}
    >
      {/* Explicit background for status bar (vital for iOS/Tablets) */}
      <View style={{ height: insets.top, backgroundColor: "#24293D" }} />

      <StatusBar
        barStyle="light-content"
        backgroundColor="#24293D"
      />

      <Navbar
        title="Dashboard"
        onSearchResults={setFilteredDocs}
        onSortResults={(sorted) => setFilteredDocs(sorted)}
      />

      {loading ? (
        <ActivityIndicator className="mt-4" color={theme.text} />
      ) : (
        <FlatList
          data={filteredDocs}
          persistentScrollbar={true}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 150 }}
          ListHeaderComponent={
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
                {/* Stats Cards Grid */}
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    marginTop: 24,
                    paddingHorizontal: paddingX,
                    gap: cardGap
                  }}
                >
                  {[
                    { icon: "description", customIcon: require("../assets/draft_document_icon.png"), title: "Draft Document", count: draftCount, subtitle: "Waiting for signature" },
                    { icon: "check-circle", customIcon: require("../assets/completed_document_icon.png"), title: "Completed Document", count: completedCount, subtitle: "Signature This Week" },
                    { icon: "inbox", customIcon: require("../assets/received_document_icon.png"), title: "Received Document", count: receivedCount, subtitle: "Waiting for signature" },
                    { icon: "send", customIcon: require("../assets/sent_document_icon.png"), title: "Sent Document", count: sentCount, subtitle: "Waiting for signature" },
                  ].map((card, i) => (
                    <DocumentStatsCard
                      key={i}
                      style={{ width: cardWidth }}
                      icon={card.icon}
                      customIcon={card.customIcon}
                      title={card.title}
                      count={card.count}
                      subtitle={card.subtitle}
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

                <View
                  className="border-b pb-2 mt-10 mb-4 px-4"
                  style={{ borderColor: theme.border }}
                >
                  <Text
                    className="text-[16px] font-semibold"
                    style={{ color: theme.text }}
                  >
                    Recent Document Activity
                  </Text>
                </View>

                <DocumentTableHeader theme={theme} />
              </View>
            </TouchableWithoutFeedback>
          }
          renderItem={({ item }) => <DocumentRow item={item} theme={theme} />}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<EmptyListMessage theme={theme} />}
        />
      )}

      {/* Overlay to close FAB on outside tap */}
      {fabOpen && (
        <TouchableWithoutFeedback onPress={toggleFab}>
          <View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 1,
            }}
          />
        </TouchableWithoutFeedback>
      )}

      {/* Floating Buttons */}
      <FABGroup>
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
    </View >
  );
}
