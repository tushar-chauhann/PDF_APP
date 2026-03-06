// hooks/useDocumentRename.js
import { useState } from "react";
import { ToastAndroid } from "react-native";
import * as FileSystem from "expo-file-system";
import axios from "axios";
import { BASE_URL } from "../config";
import { fetchDocuments } from "../utils/api";

export default function useDocumentRename(setDocs, setFilteredDocs, closeMenu) {
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState("");

  const handleRename = (item) => {
    setRenamingId(item.id);
    setRenameText((item.fileName || "").replace(".pdf", ""));
  };

  const saveRename = async (item) => {
    if (!renameText.trim()) return;

    try {
      const fileUri = FileSystem.documentDirectory + "userdata.json";
      const data = await FileSystem.readAsStringAsync(fileUri);
      const token = JSON.parse(data)?.token;

      if (!token) {
        ToastAndroid.show("Session expired, login again", ToastAndroid.SHORT);
        return;
      }

      const finalName = renameText.trim().endsWith(".pdf")
        ? renameText.trim()
        : renameText.trim() + ".pdf";

      await axios.put(
        `${BASE_URL}/api/documents/${item.id}/rename`,
        { newName: finalName },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const refreshed = await fetchDocuments();
      setDocs(refreshed);
      setFilteredDocs(refreshed);

      ToastAndroid.show("Renamed successfully ✅", ToastAndroid.SHORT);
      closeMenu();
    } catch (err) {
      console.log("Rename error:", err?.response?.data || err.message);
      ToastAndroid.show("Rename failed    ", ToastAndroid.SHORT);
    }
  };

  return {
    renamingId,
    renameText,
    setRenameText,
    handleRename,
    saveRename,
  };
}
