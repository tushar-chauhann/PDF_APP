import { ToastAndroid } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";

export default function usePermissions() {
  const captureDocument = async (uploadCameraPdf) => {
    const { status: camStatus } =
      await ImagePicker.requestCameraPermissionsAsync();
    const { status: libStatus } = await MediaLibrary.requestPermissionsAsync();

    if (camStatus !== "granted" || libStatus !== "granted") {
      ToastAndroid.show("Permissions required!", ToastAndroid.SHORT);
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (result.canceled) return;

    // Send imageBase64 to uploadCameraPdf()
    uploadCameraPdf(result.assets[0].base64);
  };

  return { captureDocument };
}
