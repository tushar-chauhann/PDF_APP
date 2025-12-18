import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { MaterialIcons, Ionicons, FontAwesome5 } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import CustomAlert from "./CustomAlert";


export default function StampModal({ visible, onClose, onSave }) {
  const [tab, setTab] = useState("stamp");
  const [subject, setSubject] = useState("");
  const [author, setAuthor] = useState("");
  const [signedBy, setSignedBy] = useState("");
  const [stampStyle, setStampStyle] = useState("normal");
  const [color, setColor] = useState("black");
  const [uploadedStamps, setUploadedStamps] = useState([]);
  const [stampHistory, setStampHistory] = useState([]);

  const [dateTimeOption, setDateTimeOption] = useState("none");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customDateText, setCustomDateText] = useState("");
  const [customTime, setCustomTime] = useState("");

  const [alertVisible, setAlertVisible] = useState(false);
const [alertTitle, setAlertTitle] = useState("");
const [alertMessage, setAlertMessage] = useState("");
const [alertConfirm, setAlertConfirm] = useState(() => {});


  const dateTimeOptions = [
    { key: "none", label: "None" },
    { key: "date", label: "Date only" },
    { key: "time", label: "Time only" },
    { key: "datetime", label: "Date & Time" },
    { key: "custom", label: "Custom" },
  ];


  const showCustomAlert = (title, message, onConfirm = () => {}) => {
  setAlertTitle(title);
  setAlertMessage(message);
  setAlertConfirm(() => onConfirm);
  setAlertVisible(true);
};



  const getTextSize = (text, maxLength, baseSize) => {
    if (!text) return baseSize;
    const ratio = Math.min(1, maxLength / text.length);
    return Math.max(baseSize * 0.6, baseSize * ratio);
  };

  const renderCircularStamp = () => {
    const companyName = (subject || "COMPANY PVT. LTD.").toUpperCase();
    const authorName = author || "Authorised Signatory";

    const companyFontSize = getTextSize(companyName, 20, 10);
    const authorFontSize = getTextSize(authorName, 15, 9);

    const companyChars = companyName.split("");
    const totalChars = companyChars.length;
    const radius = 70;
    const centerX = 100;
    const centerY = 100;

    return (
      <View className="items-center justify-center w-[200px] h-[200px]">
        {/* Outer circle */}
        <View
          style={{
            position: "absolute",
            width: 160,
            height: 160,
            borderRadius: 80,
            borderWidth: 2,
            borderColor: color,
            top: 20,
            left: 20,
          }}
        />

        {/* Inner circle */}
        <View
          style={{
            position: "absolute",
            width: 120,
            height: 120,
            borderRadius: 60,
            borderWidth: 1,
            borderColor: color,
            top: 40,
            left: 40,
          }}
        />

        {/* Company text arranged around circle */}
        {companyChars.map((char, index) => {
          const starGapAngle = 0.7;
          const availableAngle = 2 * Math.PI - starGapAngle;

          const angle =
            (index / totalChars) * availableAngle +
            (Math.PI / 2 + starGapAngle / 2);

          const x = centerX + radius * Math.cos(angle);
          const y = centerY + radius * Math.sin(angle);
          const rotation = (angle * 180) / Math.PI + 90;

          return (
            <Text
              key={index}
              style={{
                position: "absolute",
                left: x - 6,
                top: y - 8,
                fontSize: companyFontSize,
                fontWeight: "bold",
                color: color,
                transform: [{ rotate: `${rotation}deg` }],
                textAlign: "center",
                width: 12,
              }}
            >
              {char}
            </Text>
          );
        })}

        {/* Center author text */}
        <View className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 items-center">
          <Text
            className="text-center font-semibold"
            style={{ color, fontSize: authorFontSize }}
          >
            {authorName}
          </Text>
        </View>

        {/* Star at bottom */}
        <Text
          style={{
            position: "absolute",
            bottom: 20,
            left: 92,
            color: color,
            fontSize: 16,
            fontWeight: "bold",
          }}
        >
          ★
        </Text>
      </View>
    );
  };

  const renderNormalStamp = () => {
    const companyName = subject || "YOUR COMPANY NAME HERE";
    const authorName = author || "Authorised Signatory";
    const signedByName = signedBy || "Signed By";

    const companyFontSize = getTextSize(companyName, 25, 14);
    const authorFontSize = getTextSize(authorName, 20, 12);

    return (
      <View className="items-center">
        {/* Main stamp container */}
        <View
          style={{
            borderWidth: 2,
            borderStyle: "solid",
            borderColor: color,
            padding: 16,
            minWidth: 280,
            minHeight: 100,
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          {/* Company name */}
          <Text
            style={{
              color: color,
              fontSize: companyFontSize,
              fontWeight: "bold",
              textAlign: "left",
              position: "absolute",
              top: 8,
              left: 8,
              right: 8,
            }}
          >
            {companyName}
          </Text>

          {/* Authorised Signatory */}
          <Text
            style={{
              color: color,
              fontSize: authorFontSize,
              fontWeight: "600",
              textAlign: "right",
              position: "absolute",
              bottom: 8,
              right: 8,
            }}
          >
            {authorName}
          </Text>
        </View>

        {/* Date/Time and Signed By (only for normal stamp) */}
        <View className="flex-row justify-between items-end w-[280px] mt-1 px-1">
          {dateTimeOption !== "none" && (
            <Text style={{ color, fontSize: 10, fontWeight: "500" }}>
              {formatDate(dateTimeOption)}
            </Text>
          )}
          {signedBy && (
            <Text style={{ color, fontSize: 10, fontWeight: "500" }}>
              {signedByName}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderHistoryStampPreview = (item, scale = 0.3) => {
    if (item.stampStyle === "circle") {
      const subjectWords = (item.subject || "").trim().split(" ");
      let topText, bottomText;

      if (subjectWords.length >= 2) {
        const midPoint = Math.ceil(subjectWords.length / 2);
        topText = subjectWords.slice(0, midPoint).join(" ").toUpperCase();
        bottomText = subjectWords.slice(midPoint).join(" ").toUpperCase();
      } else if (subjectWords.length === 1) {
        topText = subjectWords[0].toUpperCase();
        bottomText = "LONDON";
      } else {
        topText = "SERVICES";
        bottomText = "LONDON";
      }

      const authorName = item.author || "Abhishek Saw";
      const topFontSize = 10 * scale;
      const bottomFontSize = 10 * scale;
      const authorFontSize = getTextSize(authorName, 15, 12) * scale;
      const radius = 70 * scale;
      const centerX = 100 * scale;
      const centerY = 100 * scale;

      return (
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            width: 200 * scale,
            height: 200 * scale,
          }}
        >
          {/* Outer circle */}
          <View
            style={{
              position: "absolute",
              width: 160 * scale,
              height: 160 * scale,
              borderRadius: 80 * scale,
              borderWidth: 2 * scale,
              borderColor: item.color,
              top: 20 * scale,
              left: 20 * scale,
            }}
          />
          {/* Inner circle */}
          <View
            style={{
              position: "absolute",
              width: 120 * scale,
              height: 120 * scale,
              borderRadius: 60 * scale,
              borderWidth: 1 * scale,
              borderColor: item.color,
              top: 40 * scale,
              left: 40 * scale,
            }}
          />

          {/* Top text on top arc */}
          {topText.split("").map((char, index) => {
            const totalChars = topText.length;
            const startAngle = -Math.PI * 0.7;
            const endAngle = -Math.PI * 0.3;
            const angle =
              startAngle + (index / (totalChars - 1)) * (endAngle - startAngle);

            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            const rotation = (angle * 180) / Math.PI + 90;

            return (
              <Text
                key={`top-${index}`}
                style={{
                  position: "absolute",
                  left: x - 6 * scale,
                  top: y - 8 * scale,
                  fontSize: topFontSize,
                  fontWeight: "bold",
                  color: item.color,
                  transform: [{ rotate: `${rotation}deg` }],
                  textAlign: "center",
                  width: 12 * scale,
                }}
              > 
                {char}
              </Text>
            );
          })}

          {/* Bottom text on bottom arc */}
          {bottomText.split("").map((char, index) => {
            const totalChars = bottomText.length;
            const startAngle = Math.PI * 0.3;
            const endAngle = Math.PI * 0.7;
            const angle =
              startAngle + (index / (totalChars - 1)) * (endAngle - startAngle);

            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            const rotation = (angle * 180) / Math.PI + 90;

            return (
              <Text
                key={`bottom-${index}`}
                style={{
                  position: "absolute",
                  left: x - 6 * scale,
                  top: y - 8 * scale,
                  fontSize: bottomFontSize,
                  fontWeight: "bold",
                  color: item.color,
                  transform: [{ rotate: `${rotation}deg` }],
                  textAlign: "center",
                  width: 12 * scale,
                }}
              >
                {char}
              </Text>
            );
          })}

          {/* Center author text */}
          <View
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: [
                { translateX: -(60 * scale) },
                { translateY: -authorFontSize / 2 },
              ],
              width: 120 * scale,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: item.color,
                fontSize: authorFontSize,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {authorName}
            </Text>
          </View>
          {/* Star at bottom */}
          <Text
            style={{
              position: "absolute",
              bottom: 20 * scale,
              left: "50%",
              transform: [{ translateX: -8 * scale }],
              color: item.color,
              fontSize: 16 * scale,
              fontWeight: "bold",
            }}
          >
            ★
          </Text>
        </View>
      );
    } else {
      // Normal stamp preview
      const companyName = item.subject || "YOUR COMPANY NAME HERE";
      const authorName = item.author || "Authorised Signatory";
      const companyFontSize = getTextSize(companyName, 25, 14) * scale;
      const authorFontSize = getTextSize(authorName, 20, 12) * scale;

      return (
        <View style={{ alignItems: "flex-start" }}>
          <View
            style={{
              borderWidth: 2 * scale,
              borderStyle: "solid",
              borderColor: item.color,
              padding: 12 * scale,
              minWidth: 280 * scale,
              minHeight: 80 * scale,
              backgroundColor: "transparent",
              position: "relative",
            }}
          >
            <Text
              style={{
                color: item.color,
                fontSize: companyFontSize,
                fontWeight: "bold",
                textAlign: "left",
                fontStyle: "italic",
                position: "absolute",
                top: 8 * scale,
                left: 12 * scale,
                right: 12 * scale,
              }}
            >
              {companyName}
            </Text>
            <Text
              style={{
                color: item.color,
                fontSize: authorFontSize,
                fontWeight: "600",
                textAlign: "right",
                position: "absolute",
                bottom: 8 * scale,
                right: 12 * scale,
                left: 12 * scale,
              }}
            >
              {authorName}
            </Text>
          </View>
        </View>
      );
    }
  };

  useEffect(() => {
    loadStampHistory();
  }, []);

  const loadStampHistory = () => {
    const savedHistory = []; // Replace with actual storage loading
    setStampHistory(savedHistory);
  };

  const saveToHistory = (stampData) => {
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
  };

  const deleteFromHistory = (id) => {
    showCustomAlert(
  "Delete Stamp",
  "Are you sure you want to delete this stamp from history?",
  () => {
    setStampHistory((prev) => prev.filter((item) => item.id !== id));
  }
);

  };

  const clearAll = () => {
    setSubject("");
    setAuthor("");
    setSignedBy("");
    setColor("black");
    setStampStyle("normal");
    setUploadedStamps([]);
    setDateTimeOption("none");
    setCustomDateText("");
    setCustomTime("");
  };

  const handleSave = () => {
    if (tab === "stamp" && !subject.trim()) {
      showCustomAlert("Validation", "Please enter a subject for the stamp.");
      return;
    }

    let stampData;

    if (tab === "stamp") {
      stampData = {
        type: "stamp",
        subject,
        author,
        signedBy,
        stampStyle,
        color,
        dateTime: formatDate(dateTimeOption),
      };
    } else if (tab === "upload") {
      if (uploadedStamps.length === 0) {
        showCustomAlert("Validation", "Please upload at least one image.");
        return;
      }
      stampData = {
        type: "image",
        uri: uploadedStamps[0].uri,
      };
    }

    if (stampData) {
      saveToHistory(stampData);
      onSave(stampData);
      onClose();
    }
  };

  const handleDateInput = (text) => {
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
  };

  const handleTimeInput = (text) => {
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
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: undefined, // Remove aspect ratio constraint for free-form cropping
      quality: 1,
      allowsMultipleSelection: false,
    });
    if (!result.canceled) {
      const newStamp = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
      };
      setUploadedStamps((prev) => [...prev, newStamp]);
    }
  };

  const deleteUploadedStamp = (id) => {
    setUploadedStamps((prev) => prev.filter((stamp) => stamp.id !== id));
  };

  const formatDate = (option) => {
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
  };

  const renderTabIcon = (tabName) => {
    switch (tabName) {
      case "stamp":
        return (
          <FontAwesome5
            name="stamp"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      case "upload":
        return (
          <Ionicons
            name="cloud-upload"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      case "history":
        return (
          <MaterialIcons
            name="history"
            size={16}
            color={tab === tabName ? "#3B82F6" : "#6B7280"}
          />
        );
      default:
        return null;
    }
  };

  const filteredStampHistory = stampHistory.filter(
    (item) => item.type === "stamp"
  );

  const handleUploadedStampClick = (stamp) => {
    const stampData = {
      type: "image",
      uri: stamp.uri,
    };
    onSave(stampData);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="w-full h-[85%] bg-white rounded-t-2xl overflow-hidden">
          {/* Header */}
          <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <Text className="text-lg font-bold text-black">Stamp Manager</Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <MaterialIcons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View className="flex-row bg-gray-50">
            {[
              { key: "stamp", label: "Create" },
              { key: "upload", label: "Upload" },
              { key: "history", label: "History" },
            ].map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                className={`flex-1 p-3 border-b-2 flex-row items-center justify-center space-x-2 ${tab === t.key ? "border-blue-500 bg-white" : "border-transparent"}`}
              >
                {renderTabIcon(t.key)}
                <Text
                  className={`font-semibold ${tab === t.key ? "text-blue-500" : "text-gray-800"}`}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Content */}
          <ScrollView
            className="flex-1 px-4"
            contentContainerStyle={{ paddingBottom: 80 }}
          >
            {tab === "stamp" ? (
              <View>
                {/* Subject */}
                <Text className="mt-3 mb-1 font-semibold text-black">
                  Your Company Name
                </Text>
                <TextInput
                  value={subject}
                  onChangeText={(text) => {
                    // Remove emojis and special characters
                    const cleanText = text.replace(/[^\w\s&.-]/g, "");
                    setSubject(cleanText);
                  }}
                  placeholder="Enter Company Name"
                  placeholderTextColor="#9CA3AF"
                  className="border border-gray-300 rounded-lg px-3 py-2 text-black"
                />

                {/* Author */}
                <Text className="mt-3 mb-1 font-semibold text-black">
                  Authorised Signatory
                </Text>
                <TextInput
                  value={author}
                  onChangeText={(text) => {
                    // Remove emojis and special characters
                    const cleanText = text.replace(/[^\w\s.-]/g, "");
                    setAuthor(cleanText);
                  }}
                  placeholder="Enter Authorised Signatory"
                  placeholderTextColor="#9CA3AF"
                  className="border border-gray-300 rounded-lg px-3 py-2 text-black"
                />

                {/* Signed By */}
                {stampStyle !== "circle" && (
                  <>
                    <Text className="mt-3 mb-1 font-semibold text-black">
                      Signed By{" "}
                      <Text className="text-gray-500 font-normal">
                        (Optional)
                      </Text>
                    </Text>
                    <TextInput
                      value={signedBy}
                      onChangeText={(text) => {
                        // Remove emojis and special characters
                        const cleanText = text.replace(/[^\w\s.-]/g, "");
                        setSignedBy(cleanText);
                      }}
                      placeholder="Enter signatory name (optional)"
                      placeholderTextColor="#9CA3AF"
                      className="border border-gray-300 rounded-lg px-3 py-2 text-black"
                    />
                  </>
                )}

                {/* Date & Time */}
                {stampStyle !== "circle" && (
                  <>
                    <Text className="mt-3 mb-1 font-semibold text-black">
                      Date & Time
                    </Text>
                    <View className="relative">
                      <TouchableOpacity
                        onPress={() => setShowDropdown(!showDropdown)}
                        className="border border-gray-300 rounded-lg px-3 py-2 flex-row justify-between items-center"
                      >
                        <Text className="text-black">
                          {
                            dateTimeOptions.find(
                              (o) => o.key === dateTimeOption
                            )?.label
                          }
                        </Text>
                        <MaterialIcons
                          name="keyboard-arrow-down"
                          size={20}
                          color="#6B7280"
                        />
                      </TouchableOpacity>

                      {/* Dropdown overlay - Positioned relative to the input */}
                      {showDropdown && (
                        <View className="absolute top-full left-0 right-0 mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg">
                          {dateTimeOptions.map((option) => (
                            <TouchableOpacity
                              key={option.key}
                              onPress={() => {
                                setDateTimeOption(option.key);
                                setShowCustomInput(option.key === "custom");
                                setShowDropdown(false);
                              }}
                              className={`px-3 py-2 ${dateTimeOption === option.key ? "bg-blue-50" : "bg-white"}`}
                            >
                              <Text className="text-black">{option.label}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>

                    {/* Custom Date & Time */}
                    {showCustomInput && (
                      <View className="mt-2">
                        <TextInput
                          value={customDateText}
                          onChangeText={handleDateInput}
                          placeholder="MM/DD/YYYY"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg px-3 py-2 mb-2 text-black"
                        />
                        <TextInput
                          value={customTime}
                          onChangeText={handleTimeInput}
                          placeholder="HH:MM AM/PM"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="numeric"
                          className="border border-gray-300 rounded-lg px-3 py-2 text-black"
                        />
                      </View>
                    )}
                  </>
                )}

                {/* Stamp Style */}
                <Text className="mt-3 mb-1 font-semibold text-black">
                  Stamp Style
                </Text>
                <View className="flex-row space-x-3 mb-3">
                  <TouchableOpacity
                    onPress={() => setStampStyle("normal")}
                    className={`flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2 ${stampStyle === "normal" ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"}`}
                  >
                    <MaterialIcons
                      name="crop-landscape"
                      size={20}
                      color={stampStyle === "normal" ? "#3B82F6" : "#6B7280"}
                    />
                    <Text
                      className={`font-semibold ${stampStyle === "normal" ? "text-blue-500" : "text-black"}`}
                    >
                      Normal
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setStampStyle("circle")}
                    className={`flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2 ${stampStyle === "circle" ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"}`}
                  >
                    <MaterialIcons
                      name="radio-button-unchecked"
                      size={20}
                      color={stampStyle === "circle" ? "#3B82F6" : "#6B7280"}
                    />
                    <Text
                      className={`font-semibold ${stampStyle === "circle" ? "text-blue-500" : "text-black"}`}
                    >
                      Circle
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Color Picker */}
                <Text className="mt-3 mb-1 font-semibold text-black">
                  Color
                </Text>
                <View className="flex-row space-x-3">
                  {["black", "#FF0000", "#0000FF", "#008000", "#800080"].map(
                    (c) => (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setColor(c)}
                        className={`w-8 h-8 rounded-full border-2 ${color === c ? "border-gray-800 border-2" : "border-gray-300"}`}
                        style={{ backgroundColor: c }}
                      />
                    )
                  )}
                </View>

                {/* Preview */}
                <Text className="mt-4 font-semibold text-black">Preview</Text>
                <View className="mt-2 items-center justify-center bg-gray-50 rounded-xl p-4">
                  {stampStyle === "circle"
                    ? renderCircularStamp()
                    : renderNormalStamp()}
                </View>
              </View>
            ) : tab === "upload" ? (
              <View className="mt-3">
                <View className="items-center mb-4">
                  <TouchableOpacity
                    onPress={pickImage}
                    className="px-6 py-3 bg-blue-500 rounded-lg flex-row items-center space-x-2"
                  >
                    <Ionicons name="add" size={20} color="white" />
                    <Text className="text-white font-semibold">Add Image</Text>
                  </TouchableOpacity>
                </View>

                {uploadedStamps.length > 0 && (
                  <View>
                    <Text className="font-semibold mb-2 text-black">
                      Uploaded Stamps ({uploadedStamps.length})
                    </Text>
                    <View className="space-y-3">
                      {uploadedStamps.map((stamp, index) => (
                        <TouchableOpacity
                          key={stamp.id}
                          onPress={() => handleUploadedStampClick(stamp)}
                          className="flex-row items-center bg-gray-50 rounded-lg p-3 active:bg-gray-100"
                        >
                          <Image
                            source={{ uri: stamp.uri }}
                            className="w-16 h-8 rounded mr-3"
                            resizeMode="contain"
                          />
                          <View className="flex-1">
                            <Text className="text-sm font-medium text-black">
                              Stamp {index + 1}
                            </Text>
                            <Text className="text-xs text-gray-500">
                              Tap to use on PDF
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={(e) => {
                              e.stopPropagation();
                              deleteUploadedStamp(stamp.id);
                            }}
                            className="p-2"
                          >
                            <MaterialIcons
                              name="delete"
                              size={20}
                              color="#EF4444"
                            />
                          </TouchableOpacity>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View className="mt-3">
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="font-semibold text-lg text-black">
                    Stamp History
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {filteredStampHistory.length} stamps
                  </Text>
                </View>

                {filteredStampHistory.length === 0 ? (
                  <View className="items-center py-8">
                    <MaterialIcons name="history" size={48} color="#D1D5DB" />
                    <Text className="text-gray-500 mt-2">
                      No stamps in history
                    </Text>
                    <Text className="text-gray-400 text-sm">
                      Create stamps to see them here
                    </Text>
                  </View>
                ) : (
                  <View className="space-y-3">
                    {filteredStampHistory.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => {
                          const historyItem = {
                            type: item.type,
                            subject: item.subject,
                            author: item.author,
                            color: item.color,
                            dateTime: item.dateTime,
                            stampStyle: item.stampStyle,
                          };
                          onSave(historyItem);
                          onClose();
                        }}
                        className="bg-gray-50 rounded-lg p-3 active:bg-gray-100"
                      >
                        <View className="flex-row items-start mb-3 mr-3">
                          <View className="mr-3 bg-white rounded-lg p-2 border border-gray-200">
                            {renderHistoryStampPreview(item)}
                          </View>
                          <View className="flex-1">
                            <View className="flex-row items-center mb-1">
                              <Text
                                className="font-medium text-base mr-2"
                                style={{ color: item.color }}
                              >
                                {item.subject}
                              </Text>
                              <View
                                className={`px-2 py-1 rounded-full ${
                                  item.stampStyle === "circle"
                                    ? "bg-blue-100"
                                    : "bg-green-100"
                                }`}
                              >
                                <Text
                                  className={`text-xs font-medium ${
                                    item.stampStyle === "circle"
                                      ? "text-blue-600"
                                      : "text-green-600"
                                  }`}
                                >
                                  {item.stampStyle === "circle"
                                    ? "Circle"
                                    : "Normal"}
                                </Text>
                              </View>
                            </View>
                            <Text className="text-sm text-gray-600">
                              By {item.author}
                            </Text>
                            {item.dateTime && (
                              <Text className="text-xs text-gray-500">
                                {item.dateTime}
                              </Text>
                            )}
                            <Text className="text-xs text-blue-500 mt-1">
                              Tap to use on PDF
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={(e) => {
                              e.stopPropagation();
                              deleteFromHistory(item.id);
                            }}
                            className="p-2 bg-red-100 rounded ml-2 mt-11"
                          >
                            <MaterialIcons
                              name="delete"
                              size={16}
                              color="#EF4444"
                            />
                          </TouchableOpacity>
                        </View>
                        <Text className="text-xs text-gray-400">
                          Created{" "}
                          {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View className="flex-row justify-between px-4 py-3 border-t border-gray-200 bg-white absolute bottom-0 left-0 right-0">
            {tab !== "history" && (
              <TouchableOpacity
                onPress={clearAll}
                className="px-4 py-2 bg-gray-200 rounded-lg flex-row items-center space-x-1"
              >
                <MaterialIcons name="clear" size={16} color="#374151" />
                <Text className="font-semibold text-black">Clear</Text>
              </TouchableOpacity>
            )}
            {tab !== "history" && (
              <TouchableOpacity
                onPress={handleSave}
                className="px-4 py-2 bg-green-600 rounded-lg flex-row items-center space-x-1"
              >
                <MaterialIcons name="save" size={16} color="white" />
                <Text className="text-white font-bold">
                  {tab === "stamp" ? "Save Stamp" : "Use Stamp"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
