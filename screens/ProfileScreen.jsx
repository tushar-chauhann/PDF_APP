import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomAlert from "../components/CustomAlert";

import {
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFail,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFail,
} from "../store/slice/profileSlice";

import { getProfile, updateProfile } from "../utils/api";
import * as ImagePicker from "expo-image-picker";
import { AppContext } from "../context/AppContext";
import { API_BASE_URL } from "@env";

const ProfileScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { profile, loading } = useSelector((state) => state.profile);
  const { theme, darkMode } = useContext(AppContext);

  const [name, setName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [localImage, setLocalImage] = useState(null);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => {});

  const showAlert = (title, message, onConfirm = null) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  // Load profile
  const loadUserProfile = async () => {
    dispatch(fetchProfileRequest());
    try {
      const data = await getProfile();
      dispatch(fetchProfileSuccess(data));
    } catch (err) {
      dispatch(fetchProfileFail(err.message));
    }
  };

  useEffect(() => {
    loadUserProfile();
  }, []);

  // Set fields from profile
  useEffect(() => {
    if (profile) {
      setName(profile.name || "");

      // Only set URL if backend has a photo
      if (profile.photo) {
        setPhoto(`${API_BASE_URL.replace(/\/$/, "")}${profile.photo}`);
      }
    }
  }, [profile]);

  // Pick a new photo
  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert("Permission Needed", "Allow gallery access to pick a photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], // ✅ NEW NON-DEPRECATED SYNTAX
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      setLocalImage(result.assets[0].uri);
      setPhoto(result.assets[0].uri);
    }
  };

  // Save Profile
  const saveHandler = async () => {
    dispatch(updateProfileRequest());

    try {
      const updated = await updateProfile(name, localImage || null);
      dispatch(updateProfileSuccess(updated));

      const fresh = await getProfile();
      dispatch(fetchProfileSuccess(fresh));
    } catch (err) {
      dispatch(updateProfileFail(err.message));
      showAlert("Update Failed", err.message);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom, 
      }}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"} 
        backgroundColor={theme.background}
      />

      <Navbar title="Profile" onBack={() => navigation.goBack()} />

      <ScrollView style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        {/* Profile Image */}
        <View style={{ alignItems: "center", marginTop: 20 }}>
          <View style={{ position: "relative" }}>
            <TouchableOpacity onPress={pickPhoto}>
              {photo ? (
                <Image
                  source={{ uri: photo }}
                  style={{ width: 130, height: 130, borderRadius: 100 }}
                />
              ) : (
                <View
                  style={{
                    width: 130,
                    height: 130,
                    borderRadius: 100,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                />
              )}
            </TouchableOpacity>

            {/* Camera Icon */}
            <TouchableOpacity
              onPress={pickPhoto}
              style={{
                position: "absolute",
                bottom: 4,
                right: 4,
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.border,
                padding: 8,
                borderRadius: 50,
              }}
            >
              <Image
                source={{
                  uri: "https://img.icons8.com/ios-filled/50/ffffff/camera.png",
                }}
                style={{ width: 18, height: 18, tintColor: theme.text }}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Form */}
        <View style={{ marginTop: 40 }}>
          <Text style={{ color: theme.text, marginBottom: 6 }}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.card,
              color: theme.text,
              borderRadius: 12,
              padding: 12,
            }}
          />

          <Text
            style={{
              color: theme.text,
              marginBottom: 6,
              marginTop: 20,
            }}
          >
            Email
          </Text>
          <TextInput
            editable={false}
            value={profile?.email || ""}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.card,
              color: theme.text,
              borderRadius: 12,
              padding: 12,
            }}
          />
        </View>

        <TouchableOpacity
          onPress={saveHandler}
          style={{
            backgroundColor: theme.primary,
            padding: 16,
            borderRadius: 12,
            marginTop: 40,
            marginBottom: 60,
          }}
        >
          <Text
            style={{
              color: "#fff",
              textAlign: "center",
              fontSize: 18,
              fontWeight: "600",
            }}
          >
            {loading ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
