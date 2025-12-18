import { useContext, useState, useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  TouchableOpacity,
  View,
  Text,
  Pressable,
  Alert,
  Linking,
  Share,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import AboutModal from "./AboutModal";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { removeUserData } from "../utils/localStorage";
import CustomAlert from "./CustomAlert";

const { width } = Dimensions.get("window");
const PANEL_W = width * 0.8;

export default function Sidebar({ open, onClose }) {
  const slide = useRef(new Animated.Value(-PANEL_W)).current;
  const { darkMode, setDarkMode } = useContext(AppContext);
  const [about, setAbout] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => {});

  const navigation = useNavigation();

  useEffect(() => {
    Animated.timing(slide, {
      toValue: open ? 0 : -PANEL_W,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [open]);

  const showCustomAlert = (title, message, onConfirm) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const handleLogout = async () => {
    showCustomAlert(
      "Log Out",
      "Are you sure you want to log out?",
      async () => {
        await removeUserData();
        navigation.replace("Login");
      }
    );
  };

  const handleAllDocumentsPress = () => {
    onClose();
    navigation.navigate("Files");
  };

  const handlePremiumPress = () => {
    showCustomAlert(
      "Coming Soon",
      "Premium features will be available soon!",
      () => {}
    );
  };

  const handleRatePress = async () => {
    try {
      const playStoreUrl =
        "https://play.google.com/store/apps/details?id=com.yourapp.pdfreader";
      await Linking.openURL(playStoreUrl);
    } catch (error) {
      showCustomAlert("Error", "Could not open Play Store");
    }
  };

  const handleSharePress = async () => {
    try {
      await Share.share({
        message:
          "Check out this amazing PDF Reader app! Download it from Play Store.",
        title: "PDFReader App",
      });
    } catch (error) {
      showCustomAlert("Error", "Could not open Play Store");
    }
  };

  const handleAboutPress = () => {
    setAbout(true);
  };

  const handlePrivacyPolicyPress = () => {
    onClose();
    navigation.navigate("Policy");
  };

  if (!open) return null;

  return (
    // <SafeAreaView className="absolute inset-0 z-50 flex-row bg-transparent">
    <SafeAreaView className="absolute inset-0 z-[999999] flex-row bg-transparent">
      <Animated.View
        style={{ transform: [{ translateX: slide }], width: PANEL_W }}
        className="bg-[#2F364F] px-5 py-16"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        >
          {/* Header */}
          <View className="mb-12 items-start">
            <MaterialIcons name="picture-as-pdf" size={90} color="#fff" />
            <Text className="text-white text-5xl font-bold mt-2">PDF</Text>
          </View>

          <TouchableOpacity
            onPress={onClose}
            className="absolute right-4 top-6 z-50 p-2 rounded-full bg-gray-200"
          >
            <MaterialIcons name="close" size={24} color="#8E8E93" />
          </TouchableOpacity>

          {/* All Documents */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={handleAllDocumentsPress}
          >
            <MaterialIcons name="folder" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              All Documents
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={() => {
              onClose();
              navigation.navigate("Starred");
            }}
          >
            <MaterialIcons name="star" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              Starred
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* 🕒 History */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={() => {
              onClose();
              navigation.navigate("History");
            }}
          >
            <MaterialIcons name="history" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              History
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* Premium */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={handlePremiumPress}
          >
            <MaterialIcons name="workspace-premium" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              Premium
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* Rate App */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={handleRatePress}
          >
            <MaterialIcons name="star-rate" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              Rate App
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* Share App */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={handleSharePress}
          >
            <MaterialIcons name="share" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              Share App
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* About */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
            onPress={handleAboutPress}
          >
            <MaterialIcons name="info" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              About
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* Privacy Policy */}
          <TouchableOpacity
            className="flex-row items-center bg-white rounded-3xl py-3 px-5"
            onPress={handlePrivacyPolicyPress}
          >
            <MaterialIcons name="privacy-tip" size={20} color="#2F364F" />
            <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
              Privacy Policy
            </Text>
            <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
          </TouchableOpacity>

          {/* Logout Button */}
          <View className="flex-1 justify-end mb-10">
            <TouchableOpacity
              onPress={handleLogout}
              className="items-center justify-center border border-white rounded-full py-3 mx-4 mt-20"
              activeOpacity={0.8}
            >
              <Text className="text-white text-base font-semibold">
                Log Out
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Animated.View>

      {/* Overlay */}
      <Pressable className="flex-1 bg-black/40" onPress={onClose} />

      {/* About Modal */}
      <AboutModal visible={about} onClose={() => setAbout(false)} />
      {/* Custom Alert */}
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
    </SafeAreaView>
  );
}
