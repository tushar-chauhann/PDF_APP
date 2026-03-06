import React, { useContext, useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  BackHandler,
  Animated,
  findNodeHandle,
  UIManager,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DocumentCardRow from "../components/Document/DocumentCardRow";
import DocumentOptionsMenu from "../components/Document/DocumentOptionsMenu";

// HOOKS
import useDocumentFilter from "../hooks/useDocumentFilter";
import useDocumentRename from "../hooks/useDocumentRename";
import useDocumentDelete from "../hooks/useDocumentDelete";
import useDocumentStar from "../hooks/useDocumentStar";

import { fetchDocuments } from "../utils/api";

export default function FilesScreen({ navigation, route }) {
  const autoFilter = route?.params?.autoFilter || "All";
  const autoTitle = route?.params?.autoTitle || "Documents";

  const { docs, setDocs, starred, setStarred, darkMode, theme } =
    useContext(AppContext);

  const insets = useSafeAreaInsets();
  const iconRefs = useRef({});

  // ACTIVE TAB
  const [activeCategory, setActiveCategory] = useState(autoFilter);
  const [navbarTitle, setNavbarTitle] = useState("All Documents");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // MENU STATE
  const [menuData, setMenuData] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 20 });
  const [menuAnim] = useState(new Animated.Value(0));

  // FILTER HOOK
  const { filteredDocs, setFilteredDocs, applyFilter } = useDocumentFilter(
    docs,
    activeCategory,
    searchQuery
  );

  // RENAME HOOK
  const {
    renamingId,
    renameText,
    setRenameText,
    handleRename,
    saveRename,
  } = useDocumentRename(setDocs, setFilteredDocs, closeMenu);

  // DELETE HOOK
  const { handleDelete } = useDocumentDelete(
    docs,
    setDocs,
    setFilteredDocs,
    closeMenu
  );

  // STAR HOOK
  const { handleStar } = useDocumentStar(starred, setStarred, closeMenu);

  // → MENU OPEN
  const openMenuAtPosition = (id, item) => {
    const handle = findNodeHandle(iconRefs.current[id]);
    if (!handle) return;

    UIManager.measureInWindow(handle, (x, y, width, height) => {
      setMenuPos({ top: y + height + 8, right: 20 });
      setMenuData({ id, item, navigation });
      Animated.timing(menuAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    });
  };

  // → MENU CLOSE
  function closeMenu() {
    Animated.timing(menuAnim, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      setMenuData(null);
      setRenameText("");
    });
  }

  // → HARDWARE BACK BUTTON closes menu
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (menuData) {
        closeMenu();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [menuData]);

  // → Reload documents when screen gains focus
  useEffect(() => {
    const reload = async () => {
      try {
        setIsLoading(true);
        const refreshed = await fetchDocuments();
        setDocs(refreshed);
        applyFilter(activeCategory, searchQuery);
      } catch (err) {
        console.log("    REFRESH ERROR:", err);
      } finally {
        setTimeout(() => {
          setIsLoading(false);
        }, 500);
      }
    };
    const unsub = navigation.addListener("focus", reload);
    return unsub;
  }, [navigation]);

  // → Category applied from Home
  useEffect(() => {
    if (route?.params?.autoTitle) {
      setNavbarTitle(route.params.autoTitle);
      setActiveCategory(autoFilter);
    } else {
      setNavbarTitle("All Documents");
      setActiveCategory("All");
    }
  }, [route?.params]);

  // → Set title on category change
  useEffect(() => {
    if (activeCategory === "All") {
      setNavbarTitle("All Documents");
    } else {
      setNavbarTitle(`${activeCategory} Documents`);
    }
  }, [activeCategory]);

  // SEARCH + SORT
  const handleNavbarSearch = (q) => setSearchQuery(q);

  const handleNavbarSortResults = (sorted) => {
    setFilteredDocs(sorted);
  };

  const handleNavbarFilterSelect = (cat) => {
    setActiveCategory(cat);
    if (cat === "All") setNavbarTitle("All Documents");
    else setNavbarTitle(`${cat} Documents`);
  };

  // RENDER ITEM
  const renderItem = ({ item }) => (
    <DocumentCardRow
      item={item}
      darkMode={darkMode}
      theme={theme}
      navigation={navigation}
      menuData={menuData}
      openMenuAtPosition={openMenuAtPosition}
      closeMenu={closeMenu}
      iconRefs={iconRefs}
    />
  );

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
        title={navbarTitle}
        isFilesScreen={true}
        onSearchQuery={handleNavbarSearch}
        onSortResults={handleNavbarSortResults}
        onFilterSelect={handleNavbarFilterSelect}
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      ) : (
        <FlatList
          data={filteredDocs}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: 100,
            flexGrow: 1,
            justifyContent: filteredDocs.length === 0 ? "center" : "flex-start",
          }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center">
              <MaterialIcons name="folder-open" size={70} color={theme.text} />
              <Text
                className="text-base mt-3"
                style={{ color: theme.text }}
              >
                No documents found
              </Text>
            </View>
          }
        />
      )}

      {/* MENU (refactored component) */}
      <DocumentOptionsMenu
        menuData={menuData}
        menuPos={menuPos}
        menuAnim={menuAnim}
        darkMode={darkMode}
        theme={theme}
        renamingId={renamingId}
        renameText={renameText}
        setRenameText={setRenameText}
        saveRename={saveRename}
        handleRename={handleRename}
        handleDelete={handleDelete}
        handleStar={handleStar}
        closeMenu={closeMenu}
        starred={starred}
      />
    </View>
  );
}
