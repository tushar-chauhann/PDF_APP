import * as FileSystem from "expo-file-system";

const FILE_PATH = FileSystem.documentDirectory + "userdata.json";

//         Save (merge with previous data)
export const saveUserData = async (data) => {
  try {
    let existing = {};

    const file = await FileSystem.getInfoAsync(FILE_PATH);
    if (file.exists) {
      const raw = await FileSystem.readAsStringAsync(FILE_PATH);
      existing = JSON.parse(raw);
    }

    const merged = { ...existing, ...data };

    await FileSystem.writeAsStringAsync(FILE_PATH, JSON.stringify(merged));
  } catch (error) {
    console.log("Error saving user:", error);
  }
};

//         Get
export const getUserData = async () => {
  try {
    const file = await FileSystem.getInfoAsync(FILE_PATH);
    if (!file.exists) return null;

    const data = await FileSystem.readAsStringAsync(FILE_PATH);
    return JSON.parse(data);
  } catch (error) {
    console.log("Error reading user:", error);
    return null;
  }
};

//         Delete
export const removeUserData = async () => {
  try {
    const file = await FileSystem.getInfoAsync(FILE_PATH);
    if (file.exists) await FileSystem.deleteAsync(FILE_PATH);
  } catch (error) {
    console.log("Error deleting user:", error);
  }
};
