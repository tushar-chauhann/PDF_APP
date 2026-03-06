import { useState, useCallback } from "react";
import { Alert } from "react-native";

export default function useStampHistory() {
    const [stampHistory, setStampHistory] = useState([]);

    const loadStampHistory = useCallback(() => {
        // TODO: Replace with actual AsyncStorage loading
        const savedHistory = [];
        setStampHistory(savedHistory);
    }, []);

    const saveToHistory = useCallback((stampData) => {
        // Create a unique identifier for the stamp based on its properties
        const getStampKey = (stamp) => {
            if (stamp.type === "stamp") {
                return `${stamp.type}-${stamp.subject}-${stamp.author}-${stamp.color}-${stamp.stampStyle}`;
            } else if (stamp.type === "image") {
                return `${stamp.type}-${stamp.uri}`;
            }
            return `${stamp.type}-${Date.now()}`; // fallback
        };

        const newStampKey = getStampKey(stampData);

        // Check if a stamp with the same properties already exists
        const isDuplicate = stampHistory.some((existingStamp) => {
            const existingStampKey = getStampKey(existingStamp);
            return existingStampKey === newStampKey;
        });

        // If it's a duplicate, don't save it again
        if (isDuplicate) {
            return;
        }

        const historyItem = {
            id: Date.now().toString(),
            ...stampData,
            createdAt: new Date().toISOString(),
        };
        const newHistory = [historyItem, ...stampHistory];
        setStampHistory(newHistory);

        // TODO: Save to AsyncStorage
    }, [stampHistory]);

    const deleteFromHistory = useCallback((id) => {
        Alert.alert(
            "Delete Stamp",
            "Are you sure you want to delete this stamp from history?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        setStampHistory((prev) => prev.filter((item) => item.id !== id));
                        // TODO: Update AsyncStorage
                    },
                },
            ]
        );
    }, []);

    const filteredStampHistory = stampHistory.filter(
        (item) => item.type === "stamp"
    );

    return {
        stampHistory,
        setStampHistory,
        loadStampHistory,
        saveToHistory,
        deleteFromHistory,
        filteredStampHistory,
    };
}
