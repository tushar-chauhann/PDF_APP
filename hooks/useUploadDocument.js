

import { ToastAndroid, Linking } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import { uploadPdfFile } from "../utils/api";
import { useNavigation } from "@react-navigation/native";

export default function useUploadDocument(fetchDocs) {
  const navigation = useNavigation(); // Initialize useNavigation

  /* --------------------------------------------------
     Helper → Convert content:// or temp file to file:// 
  ----------------------------------------------------*/
  const ensureLocalCopy = async (uri) => {
    const newPath = FileSystem.cacheDirectory + `doc_${Date.now()}.pdf`;
    await FileSystem.copyAsync({ from: uri, to: newPath });
    return newPath;
  };

  /* --------------------------------------------------
     PICK PDF (Files + Google Drive)
  ----------------------------------------------------*/
  const pickPdf = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true, // REQUIRED for Drive
      });

      if (res.canceled) return;

      const file = res.assets[0];

      // FIX 1 → Drive returns content://
      const safeUri = file.uri.startsWith("content://")
        ? await ensureLocalCopy(file.uri)
        : file.uri;

      const uploadedDoc = await uploadPdfFile(safeUri, file.name); // Capture the returned document

      ToastAndroid.show("Uploaded Successfully 📄", ToastAndroid.SHORT);
      fetchDocs();

      // Navigate to DocumentDetail screen after upload
      if (uploadedDoc) {
        navigation.navigate("DocumentDetail", { doc: uploadedDoc });
      }
    } catch (err) {
      console.log("Upload error:", err);
      const msg = err.message.includes("File too large")
        ? "File too large for server ⚠️"
        : "Upload Failed";
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    }
  };

  /* --------------------------------------------------
     CAMERA IMAGE → PDF → Upload
  ----------------------------------------------------*/
  const uploadCameraPdf = async (imageBase64) => {
    try {
      const html = `
        <html><body style="margin:0;padding:0;">
          <img src="data:image/jpeg;base64,${imageBase64}" style="width:100%;" />
        </body></html>
      `;

      const pdf = await Print.printToFileAsync({ html });

      // FIX 2 → printToFileAsync returns tricky paths
      const safeUri = await ensureLocalCopy(pdf.uri);

      const uploadedDoc = await uploadPdfFile(safeUri, `scan_${Date.now()}.pdf`); // Capture the returned document

      ToastAndroid.show("Scan Uploaded 📄", ToastAndroid.SHORT);
      fetchDocs();

      // Navigate to DocumentDetail screen after upload
      if (uploadedDoc) {
        navigation.navigate("DocumentDetail", { doc: uploadedDoc });
      }
    } catch (err) {
      console.log("Camera PDF upload error:", err);
      ToastAndroid.show("Camera Upload Failed    ", ToastAndroid.SHORT);
    }
  };

  /* --------------------------------------------------
     PICK FROM DRIVE (Opens Google Drive App)
  ----------------------------------------------------*/
  const pickFromDrive = async () => {
    try {
      const driveUrl = "https://drive.google.com/drive/my-drive";
      const canOpen = await Linking.canOpenURL(driveUrl);

      if (canOpen) {
        await Linking.openURL(driveUrl);
        ToastAndroid.show(
          "Please share PDF from Drive to this app",
          ToastAndroid.LONG
        );
      } else {
        ToastAndroid.show(
          "Google Drive not available",
          ToastAndroid.SHORT
        );
      }
    } catch (err) {
      console.log("Drive open error:", err);
      ToastAndroid.show("Failed to open Drive", ToastAndroid.SHORT);
    }
  };

  return {
    pickPdf,
    pickFromDrive,
    uploadCameraPdf,
  };
}

