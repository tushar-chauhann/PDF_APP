import { ToastAndroid, Alert, Linking } from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function usePermissions() {
  const captureDocument = async (uploadCameraPdf) => {
    console.log("Requesting camera permissions...");
    const { status: camStatus } =
      await ImagePicker.requestCameraPermissionsAsync();

    console.log("Camera permission status:", camStatus);

    if (camStatus !== "granted") {
      Alert.alert(
        "Permission Required",
        "Camera permission is required to take photos.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    console.log("Launching camera...");
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });

      console.log("Camera result:", result.canceled ? "Canceled" : "Success");

      if (result.canceled) return;

      uploadCameraPdf(result.assets[0].base64);
    } catch (error) {
      console.error("Error launching camera:", error);
      Alert.alert("Error", "Failed to open camera: " + error.message);
    }
  };

  return { captureDocument };
}
