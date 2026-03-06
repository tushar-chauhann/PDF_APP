import { useContext, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
  useWindowDimensions,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import CustomAlert from "./CustomAlert";

export default function Navbar({
  title = "Dashboard",
  onSearchResults,
  onSortResults,
  onFilterSelect,
  onSearchQuery,
  isFilesScreen = false,
}) {
  const { docs, darkMode, setDarkMode, setSidebarOpen, theme } = useContext(AppContext);

  // const [open, setOpen] = useState(false); // Local state removed
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  const searchAnim = useRef(new Animated.Value(0)).current;
  const filterAnim = useRef(new Animated.Value(0)).current;

  const { width: screenWidth } = useWindowDimensions();

  // CATEGORY FILTER (Files Screen)
  const categoryOptions = [
    { label: "All Documents", key: "All" },
    { label: "Draft", key: "Draft" },
    { label: "Sent", key: "Sent" },
    { label: "Received", key: "Received" },
    { label: "Completed", key: "Completed" },
  ];

  // SORT OPTIONS (Other Screens)
  const sortOptions = [
    { label: "By name", key: "name" },
    { label: "By date modified", key: "date" },
    { label: "By size", key: "size" },
    { label: "Ascending", dir: "asc" },
    { label: "Descending", dir: "desc" },
  ];

  const showCustomAlert = (title, message, onConfirm = () => { }) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  // SEARCH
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

  // FILTER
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

  // SORT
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
    outputRange: ["0%", "100%"],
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
    setDarkMode(!darkMode);
  };

  return (
    <>
      {/* NAVBAR */}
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
        {/* LEFT AREA */}
        <View style={{ width: 50, justifyContent: "center" }}>
          <TouchableOpacity
            onPress={() => setSidebarOpen(true)}
            className="p-2 rounded-full"
          >
            <MaterialIcons name="menu" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* CENTER AREA (TITLE OR SEARCH BAR) */}
        <View style={{ flex: 1, alignItems: "flex-start", alignSelf: "stretch", justifyContent: "center", paddingRight: 8 }}>
          {/* TITLE */}
          {!searchActive && (
            <Animated.Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                opacity: titleOpacity,
                color: "#FFFFFF",
                fontSize: 16,
                fontWeight: "600",
                fontFamily: "ProzaLibre-SemiBold",
              }}
            >
              {title}
            </Animated.Text>
          )}

          {/* SEARCH BAR */}
          <Animated.View
            pointerEvents={searchActive ? "auto" : "none"}
            style={{
              width: inputWidth,
              opacity: searchAnim, // Fade out as it shrinks
              overflow: "hidden",
              backgroundColor: "#ffffff22",
              borderRadius: 20,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
              position: "absolute",
              left: 0,
              height: "100%", // Align height with container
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
                    fontSize: 15,
                  }}
                  autoFocus
                />
              </>
            )}
          </Animated.View>
        </View>

        {/* RIGHT AREA */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            onPress={toggleSearch}
            className="p-2 rounded-full mr-1"
          >
            <MaterialIcons
              name={searchActive ? "close" : "search"}
              size={23}
              color="#FFFFFF"
            />
          </TouchableOpacity>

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

          <TouchableOpacity
            onPress={toggleFilter}
            className="p-2 rounded-full ml-1"
          >
            <MaterialIcons name="tune" size={23} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>



      {/* FILTER DROPDOWN */}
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
          {/* backdrop */}
          <TouchableWithoutFeedback onPress={toggleFilter}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>

          {/* DROPDOWN */}
          <Animated.View
            className="absolute right-4 top-[100px] rounded-2xl p-2 w-48"
            style={{
              backgroundColor: darkMode ? theme.card : theme.background,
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
                  <Text style={{ color: theme.text }}>{opt.label}</Text>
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
                  <Text style={{ color: theme.text }}>{opt.label}</Text>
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
          card: theme.card,
          text: theme.text,
          subtext: theme.subtext || "#777",
        }}
      />
    </>
  );
}
