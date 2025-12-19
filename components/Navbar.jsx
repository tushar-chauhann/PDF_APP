import { useContext, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import Sidebar from "./Sidebar";
import CustomAlert from "./CustomAlert";

export default function Navbar({
  title = "Dashboard",
  onSearchResults,
  onSortResults,
  onFilterSelect,
  onSearchQuery,
  isFilesScreen = false,
  hideSearchAndFilter = false,
}) {
  const { docs, darkMode, setDarkMode } = useContext(AppContext);

  const [open, setOpen] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => {});

  const searchAnim = useRef(new Animated.Value(0)).current;
  const filterAnim = useRef(new Animated.Value(0)).current;

  const screenWidth = Dimensions.get("window").width;

  const categoryOptions = [
    { label: "All Documents", key: "All" },
    { label: "Draft", key: "Draft" },
    { label: "Sent", key: "Sent" },
    { label: "Received", key: "Received" },
    { label: "Completed", key: "Completed" },
  ];

  const sortOptions = [
    { label: "By name", key: "name" },
    { label: "By date modified", key: "date" },
    { label: "By size", key: "size" },
    { label: "Ascending", dir: "asc" },
    { label: "Descending", dir: "desc" },
  ];

  const showCustomAlert = (title, message, onConfirm = () => {}) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const toggleSearch = () => {
    Animated.timing(searchAnim, {
      toValue: searchActive ? 0 : 1,
      duration: 250,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start(() => {
      if (searchActive) {
        setQuery("");
        onSearchResults?.(docs);
        onSearchQuery?.("");
      }
      setSearchActive(!searchActive);
    });
  };

  const toggleFilter = () => {
    Animated.timing(filterAnim, {
      toValue: showFilter ? 0 : 1,
      duration: 200,
      useNativeDriver: false,
    }).start(() => setShowFilter(!showFilter));
  };

  const handleSearch = (text) => {
    const clean = text.replace(/[^\w\s.-]/g, "");
    setQuery(clean);

    const filtered = docs.filter((d) =>
      (d.name || "").toLowerCase().includes(clean.toLowerCase())
    );

    onSearchResults?.(filtered);
    onSearchQuery?.(clean);
  };

  const handleSort = (type, dir = "asc") => {
    let sorted = [...docs];

    if (type === "name") {
      sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    if (type === "date") {
      sorted.sort(
        (a, b) =>
          new Date(a.addedAt || 0).getTime() -
          new Date(b.addedAt || 0).getTime()
      );
    }

    if (type === "size") {
      sorted.sort((a, b) => (a.size || 0) - (b.size || 0));
    }

    if (dir === "desc") sorted.reverse();

    onSortResults?.(sorted);
    toggleFilter();
  };

  const handleCategorySelect = (opt) => {
    onFilterSelect?.(opt.key);
    toggleFilter();
  };

  const inputWidth = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.min(screenWidth * 0.7, 500)],
  });

  const titleOpacity = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const filterOpacity = filterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const filterTranslate = filterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  });

  const handleDarkModePress = () => {
    showCustomAlert(
      darkMode ? "Disable Dark Mode" : "Enable Dark Mode",
      `Are you sure you want to ${darkMode ? "disable" : "enable"} dark mode?`,
      () => setDarkMode(!darkMode)
    );
  };

  return (
    <>
      <View
        className="py-4 shadow-md"
        style={{
          width: screenWidth,
          backgroundColor: "#2F364F",
          borderBottomLeftRadius: 37,
          borderBottomRightRadius: 37,
          paddingHorizontal: 12,
          zIndex: 9999,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <View style={{ width: 50, justifyContent: "center" }}>
          {!searchActive && (
            <TouchableOpacity
              onPress={() => setOpen(true)}
              className="p-2 rounded-full"
            >
              <MaterialIcons name="menu" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          {!searchActive && (
            <Animated.Text
              className="text-white text-lg font-semibold"
              style={{
                opacity: titleOpacity,
                textAlign: "center",
              }}
            >
              {title}
            </Animated.Text>
          )}

          <Animated.View
            pointerEvents={searchActive ? "auto" : "none"}
            style={{
              width: inputWidth,
              height: searchActive ? 40 : 0,
              opacity: searchActive ? 1 : 0,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: searchActive ? 10 : 0,
              backgroundColor: searchActive ? "#ffffff22" : "transparent",
              borderRadius: searchActive ? 20 : 0,
              justifyContent: "center",
              overflow: "hidden",
              alignSelf: "center",
            }}
          >
            {searchActive && (
              <>
                <MaterialIcons name="search" size={20} color="#fff" />
                <TextInput
                  placeholder="Search documents..."
                  placeholderTextColor="#ddd"
                  value={query}
                  onChangeText={handleSearch}
                  style={{
                    flex: 1,
                    color: "white",
                    marginLeft: 6,
                    fontSize: 16,
                    paddingVertical: 0,
                  }}
                  autoFocus
                />
              </>
            )}
          </Animated.View>
        </View>

        <View
          style={{
            width: 96,
            flexDirection: "row",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          {!hideSearchAndFilter && (
            <TouchableOpacity
              onPress={toggleSearch}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MaterialIcons
                name={searchActive ? "close" : "search"}
                size={22}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={handleDarkModePress}
            className="p-2 rounded-full mx-1"
          >
            <MaterialIcons
              name={darkMode ? "wb-sunny" : "nights-stay"}
              size={23}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          {!hideSearchAndFilter && (
            <TouchableOpacity
              onPress={toggleFilter}
              className="p-2 rounded-full ml-1"
            >
              <MaterialIcons name="tune" size={23} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Sidebar open={open} onClose={() => setOpen(false)} />

      {showFilter && (
        <View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 999999999,
            elevation: 999999999,
          }}
        >
          <TouchableWithoutFeedback onPress={toggleFilter}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>

          <Animated.View
            className="absolute right-4 top-[72px] bg-white rounded-2xl p-2 w-48"
            style={{
              opacity: filterOpacity,
              transform: [{ translateY: filterTranslate }],
              elevation: 50,
              zIndex: 999999999,
            }}
          >
            {isFilesScreen
              ? categoryOptions.map((opt, idx) => (
                  <TouchableOpacity
                    key={idx}
                    className="py-3 px-3 rounded-xl"
                    onPress={() => handleCategorySelect(opt)}
                  >
                    <Text className="text-black">{opt.label}</Text>
                  </TouchableOpacity>
                ))
              : sortOptions.map((opt, idx) => (
                  <TouchableOpacity
                    key={idx}
                    className="py-3 px-3 rounded-xl"
                    onPress={() => {
                      if (opt.key) handleSort(opt.key);
                      if (opt.dir) handleSort("name", opt.dir);
                    }}
                  >
                    <Text className="text-black">{opt.label}</Text>
                  </TouchableOpacity>
                ))}
          </Animated.View>
        </View>
      )}
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onCancel={() => setAlertVisible(false)}
        onOk={() => {
          setAlertVisible(false);
          alertConfirm();
        }}
        theme={{
          card: "#fff",
          text: "#000",
          subtext: "#777",
        }}
      />
    </>
  );
}
