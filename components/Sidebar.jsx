import { useContext, useState, useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  TouchableOpacity,
  View,
  Text,
  Pressable,
  Linking,
  Share,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";
import AboutModal from "./AboutModal";
import { SafeAreaView } from "react-native-safe-area-context";
import { removeUserData } from "../utils/localStorage";
import CustomAlert from "./CustomAlert";

const { width } = Dimensions.get("window");
const PANEL_W = width * 0.8;

import { navigate, reset } from "../utils/navigationRef";

export default function Sidebar({ open, onClose }) {
  const slide = useRef(new Animated.Value(-PANEL_W)).current;
  const { darkMode } = useContext(AppContext);
  const [about, setAbout] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  // const navigation = useNavigation(); // REMOVED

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
        // Animate closing first
        Animated.timing(slide, {
          toValue: -PANEL_W,
          duration: 300,
          useNativeDriver: true,
        }).start(async () => {
          await removeUserData();
          reset("Login");
        });
      }
    );
  };

  const handleAllDocumentsPress = () => {
    onClose();
    // Navigate to Tabs -> Documents
    navigate("Tabs", { screen: "Documents" });
  };

  const handlePremiumPress = () => {
    showCustomAlert(
      "Coming Soon",
      "Premium features will be available soon!",
      () => { }
    );
  };

  const handleRatePress = async () => {
    try {
      const playStoreUrl =
        "https://play.google.com/store/apps/details?id=com.yourapp.pdfreader";
      await Linking.openURL(playStoreUrl);
    } catch {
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
    } catch {
      showCustomAlert("Error", "Could not share app");
    }
  };

  const handlePrivacyPolicyPress = () => {
    onClose();
    navigate("Policy");
  };

  if (!open) return null;

  return (
    <View className="absolute inset-0 z-[999999] flex-row bg-transparent" pointerEvents="box-none">
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Animated.View
          style={{ transform: [{ translateX: slide }], width: PANEL_W, zIndex: 999999, height: '100%', position: 'absolute', left: 0, top: 0 }}
          className="bg-[#2F364F] shadow-xl"
        >
          {/* TOP SECTION */}
          <SafeAreaView edges={['top']} className="px-5 pb-6 bg-[#2F364F]">
            <View className="pt-4">
              <MaterialIcons name="picture-as-pdf" size={90} color="#fff" />
              <Text className="text-white text-5xl font-bold mt-2">PDF</Text>

              {/*  Cross icon — GUARANTEED niche */}
              <TouchableOpacity
                onPress={onClose}
                className="absolute right-0 top-6 p-2 rounded-full bg-gray-200"
              >
                <MaterialIcons name="close" size={24} color="#8E8E93" />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}
          >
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
                navigate("Starred");
              }}
            >
              <MaterialIcons name="star" size={20} color="#2F364F" />
              <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
                Starred
              </Text>
              <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
              onPress={() => {
                onClose();
                navigate("History");
              }}
            >
              <MaterialIcons name="history" size={20} color="#2F364F" />
              <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
                History
              </Text>
              <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
            </TouchableOpacity>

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

            <TouchableOpacity
              className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-3"
              onPress={() => setAbout(true)}
            >
              <MaterialIcons name="info" size={20} color="#2F364F" />
              <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
                About
              </Text>
              <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center bg-white rounded-3xl py-3 px-5 mb-2"
              onPress={handlePrivacyPolicyPress}
            >
              <MaterialIcons name="privacy-tip" size={20} color="#2F364F" />
              <Text className="flex-1 ml-3 text-[#2F364F] text-base font-medium">
                Privacy Policy
              </Text>
              <MaterialIcons name="chevron-right" size={22} color="#2F364F" />
            </TouchableOpacity>

            {/*   Logout SAME WIDTH as others */}
            <View className="flex-1 justify-end mb-6">
              <TouchableOpacity
                onPress={handleLogout}
                className="items-center justify-center border border-white rounded-full py-3 mx-3 mt-2"
                activeOpacity={0.8}
              >
                <Text className="text-white text-base font-semibold">
                  Log Out
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>

        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />

        <AboutModal visible={about} onClose={() => setAbout(false)} />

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
      </View>
    </View>
  );
}
