// hooks/useDocumentStar.js
import { ToastAndroid } from "react-native";

export default function useDocumentStar(starred, setStarred, closeMenu) {
  const handleStar = (item) => {
    setStarred((prev) => ({
      ...prev,
      [item.id]: !prev[item.id],
    }));

    ToastAndroid.show(
      starred[item.id] ? "Removed" : "Starred",
      ToastAndroid.SHORT
    );

    closeMenu();
  };

  return { handleStar };
}
