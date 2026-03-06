// hooks/useDocumentDelete.js
import { ToastAndroid } from "react-native";
import * as FileSystem from "expo-file-system";
import axios from "axios";
import { BASE_URL } from "../config";

export default function useDocumentDelete(docs, setDocs, setFilteredDocs, closeMenu) {
  const handleDelete = async (item) => {
    try {
      const fileUri = FileSystem.documentDirectory + "userdata.json";
      const data = await FileSystem.readAsStringAsync(fileUri);
      const token = JSON.parse(data)?.token;

      if (!token) {
        ToastAndroid.show("Session expired, login again", ToastAndroid.SHORT);
        return;
      }

      await axios.delete(`${BASE_URL}/api/documents/${item.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const updated = docs.filter((d) => d.id !== item.id);
      setDocs(updated);
      setFilteredDocs(updated);

      ToastAndroid.show("Deleted successfully ✅", ToastAndroid.SHORT);
      closeMenu();
    } catch (err) {
      console.log("Delete error:", err?.response?.data || err.message);
      ToastAndroid.show("Delete failed    ", ToastAndroid.SHORT);
    }
  };

  return { handleDelete };
}
