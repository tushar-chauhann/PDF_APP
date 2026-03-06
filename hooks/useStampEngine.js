import { useState, useCallback, useRef } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import useSignatureWebEngine from "./useSignatureWebEngine";

export default function useStampEngine(
    subject,
    author,
    signedBy,
    stampStyle,
    color,
    dateTimeOption,
    customDateText,
    setCustomDateText,
    customTime,
    setCustomTime
) {
    const [uploadedStamps, setUploadedStamps] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const webviewRef = useRef(null);

    // Callback for when background removal is done
    const onImageProcessed = useCallback((data) => {
        const newStamp = {
            id: Date.now().toString(),
            uri: data,
        };
        setUploadedStamps((prev) => [...prev, newStamp]);
        setIsProcessing(false);
    }, []);

    // Mock functions for hook requirement
    const noOp = () => { };

    const { webviewHtml, runWebTask, onWebViewMessage } = useSignatureWebEngine(
        webviewRef,
        noOp, // onSave not used here
        noOp, // onClose not used here
        color,
        4, // dummy width
        onImageProcessed, // setProcessedImage logic adapted
        setIsProcessing
    );

    const processStampImage = useCallback(async (uri) => {
        setIsProcessing(true);
        try {
            const base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: FileSystem.EncodingType.Base64,
            });
            const base64data = `data:image/png;base64,${base64}`;

            runWebTask("removeBg", { src: base64data });
        } catch (error) {
            console.error("Bg removal failed:", error);
            setIsProcessing(false);
            // Fallback: use original image
            const newStamp = {
                id: Date.now().toString(),
                uri: uri,
            };
            setUploadedStamps((prev) => [...prev, newStamp]);
        }
    }, [runWebTask]);

    const getTextSize = useCallback((text, maxLength, baseSize) => {
        if (!text) return baseSize;
        const ratio = Math.min(1, maxLength / text.length);
        return Math.max(baseSize * 0.6, baseSize * ratio);
    }, []);

    const handleDateInput = useCallback((text) => {
        // If text is shorter than current value, user is deleting - handle specially
        if (text.length < customDateText.length) {
            // If the last character is a slash, remove both the slash and the preceding digit
            if (
                customDateText.endsWith("/") &&
                text.length === customDateText.length - 1
            ) {
                const cleanText = customDateText.slice(0, -2).replace(/\D/g, "");
                setCustomDateText(cleanText);
                return;
            }

            // Regular deletion - just remove non-digits and reformat
            const cleanText = text.replace(/\D/g, "");
            let formatted = cleanText;

            if (cleanText.length >= 2) {
                formatted = cleanText.slice(0, 2) + "/" + cleanText.slice(2);
            }

            if (cleanText.length >= 4) {
                formatted =
                    cleanText.slice(0, 2) +
                    "/" +
                    cleanText.slice(2, 4) +
                    "/" +
                    cleanText.slice(4, 8);
            }

            setCustomDateText(formatted);
            return;
        }

        // Original logic for typing/adding characters
        const numericOnly = text.replace(/\D/g, "");
        let formatted = numericOnly;

        // Validate month (1-12) when we have 2 digits
        if (numericOnly.length === 2) {
            const month = parseInt(numericOnly);
            if (month < 1 || month > 12) {
                // Invalid month, don't update
                return;
            }
        }

        // Validate day (1-31) when we have 4 digits (after MM/DD)
        if (numericOnly.length === 4) {
            const day = parseInt(numericOnly.slice(2, 4));
            if (day < 1 || day > 31) {
                // Invalid day, don't update
                return;
            }
        }

        if (numericOnly.length >= 2) {
            formatted = numericOnly.slice(0, 2) + "/" + numericOnly.slice(2);
        }

        if (numericOnly.length >= 4) {
            formatted =
                numericOnly.slice(0, 2) +
                "/" +
                numericOnly.slice(2, 4) +
                "/" +
                numericOnly.slice(4, 8);
        }

        if (formatted.length <= 10) {
            setCustomDateText(formatted);
        }
    }, [customDateText, setCustomDateText]);

    const handleTimeInput = useCallback((text) => {
        // Handle backspace/delete
        if (text.length < customTime.length) {
            // Allow backspace to work properly through all formatting stages
            let currentText = text;

            // If we're deleting from a fully formatted time, convert back to numeric format
            if (customTime.includes(" ") && text.length <= customTime.length - 4) {
                // Remove AM/PM and convert back to 24-hour format if needed
                const timePart = customTime.split(" ")[0];
                const [hours, minutes] = timePart.split(":");
                let hourNum = parseInt(hours);

                // Convert 12-hour back to 24-hour if we had AM/PM
                if (customTime.includes("PM") && hourNum !== 12) {
                    hourNum += 12;
                } else if (customTime.includes("AM") && hourNum === 12) {
                    hourNum = 0;
                }

                currentText = String(hourNum).padStart(2, "0") + minutes;
                currentText = currentText.substring(0, text.length);
            }

            setCustomTime(currentText);
            return;
        }

        // Handle input - allow numbers and A/P/a/p/M/m (for AM/PM)
        const cleanText = text.replace(/[^0-9APMapm]/g, "");

        // Check if user is trying to type AM/PM
        const hasAmPm = /[APMapm]/.test(cleanText);

        if (hasAmPm) {
            // User typed A, P, AM, PM, etc. - complete the time formatting
            const numbersOnly = cleanText.replace(/[^0-9]/g, "");

            if (numbersOnly.length === 4) {
                const hour = parseInt(numbersOnly.slice(0, 2));
                const minute = numbersOnly.slice(2, 4);

                if (hour > 23) return; // Invalid hour
                if (minute > 59) return; // Invalid minute

                // Determine AM/PM based on what user typed or hour value
                let ampm = "AM";
                if (cleanText.includes("P") || cleanText.includes("p")) {
                    ampm = "PM";
                } else if (cleanText.includes("A") || cleanText.includes("a")) {
                    ampm = "AM";
                } else {
                    // Auto-detect based on hour
                    ampm = hour >= 12 ? "PM" : "AM";
                }

                const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                const formatted =
                    String(displayHour).padStart(2, "0") + ":" + minute + " " + ampm;
                setCustomTime(formatted);
            }
            return;
        }

        // Regular numeric input
        const numericOnly = cleanText;

        // Limit to 4 digits (HHMM)
        if (numericOnly.length > 4) return;

        let formatted = numericOnly;

        // Format as user types
        if (numericOnly.length >= 1) {
            if (numericOnly.length === 1) {
                formatted = numericOnly;
            } else if (numericOnly.length === 2) {
                const hour = parseInt(numericOnly.slice(0, 2));
                if (hour > 23) return;
                formatted = numericOnly;
            } else if (numericOnly.length === 3) {
                const hour = parseInt(numericOnly.slice(0, 2));
                if (hour > 23) return;
                formatted = numericOnly.slice(0, 2) + ":" + numericOnly.slice(2, 3);
            } else if (numericOnly.length === 4) {
                const hour = parseInt(numericOnly.slice(0, 2));
                const minute = numericOnly.slice(2, 4);

                if (hour > 23) return;
                if (minute > 59) return;

                // Show HH:MM format but don't add AM/PM yet
                formatted = numericOnly.slice(0, 2) + ":" + minute;

                // Auto-add AM/PM based on hour
                const ampm = hour >= 12 ? "PM" : "AM";
                const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                formatted =
                    String(displayHour).padStart(2, "0") + ":" + minute + " " + ampm;
            }
        }

        setCustomTime(formatted);
    }, [customTime, setCustomTime]);

    const pickImage = useCallback(async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permission required', 'Please allow camera roll permissions to upload stamps.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: undefined,
            quality: 1,
            allowsMultipleSelection: false,
        });

        if (!result.canceled) {
            processStampImage(result.assets[0].uri);
        }
    }, [processStampImage]);

    const deleteUploadedStamp = useCallback((id) => {
        setUploadedStamps((prev) => prev.filter((stamp) => stamp.id !== id));
    }, []);

    const formatDate = useCallback((option) => {
        const now = new Date();
        const date = now.toLocaleDateString("en-US");
        const time = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        });

        if (option === "date") return date;
        if (option === "time") return time;
        if (option === "datetime") return `${date} ${time}`;
        if (option === "custom")
            return `${customDateText || "MM/DD/YYYY"} ${customTime || "HH:MM AM/PM"}`;
        return "";
    }, [customDateText, customTime]);

    const handleUploadedStampClick = useCallback((stamp, onSave, onClose) => {
        const stampData = {
            type: "image",
            uri: stamp.uri,
        };
        onSave(stampData);
        onClose();
    }, []);

    return {
        uploadedStamps,
        setUploadedStamps,
        isProcessing,
        webviewRef,
        webviewHtml,
        onWebViewMessage,
        getTextSize,
        handleDateInput,
        handleTimeInput,
        pickImage,
        deleteUploadedStamp,
        formatDate,
        handleUploadedStampClick,
    };
}
