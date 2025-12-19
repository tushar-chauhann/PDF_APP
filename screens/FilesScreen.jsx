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
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Navbar from "../components/Navbar";
import { AppContext } from "../context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DocumentCardRow from "../components/Document/DocumentCardRow";
import DocumentOptionsMenu from "../components/Document/DocumentOptionsMenu";

import useDocumentFilter from "../hooks/useDocumentFilter";
import useDocumentRename from "../hooks/useDocumentRename";
import useDocumentDelete from "../hooks/useDocumentDelete";
import useDocumentStar from "../hooks/useDocumentStar";

import { fetchDocuments } from "../utils/api";

export default function FilesScreen({ navigation, route }) {
  const autoFilter = route?.params?.autoFilter || "All";

  const { docs, setDocs, starred, setStarred, darkMode, theme } =
    useContext(AppContext);

  const insets = useSafeAreaInsets();
  const iconRefs = useRef({});

  const [activeCategory, setActiveCategory] = useState(autoFilter);
  const [navbarTitle, setNavbarTitle] = useState("All Documents");
  const [searchQuery, setSearchQuery] = useState("");

  const [menuData, setMenuData] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 20 });
  const [menuAnim] = useState(new Animated.Value(0));

  const { filteredDocs, setFilteredDocs, applyFilter } = useDocumentFilter(
    docs,
    activeCategory,
    searchQuery
  );

  const { renamingId, renameText, setRenameText, handleRename, saveRename } =
    useDocumentRename(setDocs, setFilteredDocs, closeMenu);

  const { handleDelete } = useDocumentDelete(
    docs,
    setDocs,
    setFilteredDocs,
    closeMenu
  );

  const { handleStar } = useDocumentStar(starred, setStarred, closeMenu);

  const openMenuAtPosition = (id, item, pos) => {
    if (!pos) return;

    setMenuPos({
      top: pos.y + pos.height + 6,
      left: pos.x - 140,
    });

    setMenuData({ id, item, navigation });

    Animated.timing(menuAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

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

  useEffect(() => {
    const reload = async () => {
      try {
        const refreshed = await fetchDocuments();
        setDocs(refreshed);
        applyFilter(activeCategory, searchQuery);
      } catch (err) {
        console.log(" REFRESH ERROR:", err);
      }
    };
    const unsub = navigation.addListener("focus", reload);
    return unsub;
  }, [navigation]);

  useEffect(() => {
    if (route?.params?.autoTitle) {
      setNavbarTitle(route.params.autoTitle);
      setActiveCategory(autoFilter);
    } else {
      setNavbarTitle("All Documents");
      setActiveCategory("All");
    }
  }, [route?.params]);

  useEffect(() => {
    if (activeCategory === "All") {
      setNavbarTitle("All Documents");
    } else {
      setNavbarTitle(`${activeCategory} Documents`);
    }
  }, [activeCategory]);

  const handleNavbarSearch = (q) => setSearchQuery(q);

  const handleNavbarSortResults = (sorted) => {
    setFilteredDocs(sorted);
  };

  const handleNavbarFilterSelect = (cat) => {
    setActiveCategory(cat);
    if (cat === "All") setNavbarTitle("All Documents");
    else setNavbarTitle(`${cat} Documents`);
  };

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
        backgroundColor: darkMode ? theme.background : "#F2F2F7",
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Navbar
        title={navbarTitle}
        isFilesScreen={true}
        onSearchQuery={handleNavbarSearch}
        onSortResults={handleNavbarSortResults}
        onFilterSelect={handleNavbarFilterSelect}
      />

      <FlatList
        data={filteredDocs}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 80,
        }}
        ListEmptyComponent={
          <View className="items-center mt-20">
            <MaterialIcons name="folder-open" size={70} color={theme.text} />
            <Text className="text-base mt-3" style={{ color: theme.text }}>
              No documents found
            </Text>
          </View>
        }
      />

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
