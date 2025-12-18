
import { ToastAndroid } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import { uploadPdfFile } from "../utils/api";

export default function useUploadDocument(fetchDocs) {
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

      await uploadPdfFile(safeUri, file.name);

      ToastAndroid.show("Uploaded Successfully 📄", ToastAndroid.SHORT);
      fetchDocs();
    } catch (err) {
      console.log("Upload error:", err);
      ToastAndroid.show("Upload Failed ❌", ToastAndroid.SHORT);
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

      await uploadPdfFile(safeUri, `scan_${Date.now()}.pdf`);

      ToastAndroid.show("Scan Uploaded 📄", ToastAndroid.SHORT);
      fetchDocs();
    } catch (err) {
      console.log("Camera PDF upload error:", err);
      ToastAndroid.show("Camera Upload Failed ❌", ToastAndroid.SHORT);
    }
  };

  return {
    pickPdf,
    uploadCameraPdf,
  };
}

