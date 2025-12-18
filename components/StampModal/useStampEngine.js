import * as ImagePicker from "expo-image-picker";
import { Text, View } from "react-native";

export default function useStampEngine(
  subject,
  author,
  signedBy,
  stampStyle,
  color,
  uploadedStamps,
  setUploadedStamps,
  stampHistory,
  setStampHistory,
  customDateText,
  setCustomDateText,
  customTime,
  setCustomTime,
  showAlert
) {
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
        <View className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 items-center">
          <Text
            className="text-center font-semibold"
            style={{ color, fontSize: authorFontSize }}
          >
            {authorName}
          </Text>
        </View>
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
        <View className="flex-row justify-between items-end w-[280px] mt-1 px-1">
          {formatDate("date") && (
            <Text style={{ color, fontSize: 10, fontWeight: "500" }}>
              {formatDate("date")}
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
    return renderNormalStamp(); // Keeping behavior original (simplified preview)
  };

  const loadStampHistory = () => {
    const savedHistory = [];
    setStampHistory(savedHistory);
  };

  const saveToHistory = (stampData) => {
    const getStampKey = (stamp) => {
      if (stamp.type === "stamp") {
        return `${stamp.type}-${stamp.subject}-${stamp.author}-${stamp.color}-${stamp.stampStyle}`;
      } else if (stamp.type === "image") {
        return `${stamp.type}-${stamp.uri}`;
      }
      return `${stamp.type}-${Date.now()}`;
    };

    const newStampKey = getStampKey(stampData);
    const isDuplicate = stampHistory.some(
      (existingStamp) => getStampKey(existingStamp) === newStampKey
    );

    if (isDuplicate) return;

    const historyItem = {
      id: Date.now().toString(),
      ...stampData,
      createdAt: new Date().toISOString(),
    };

    setStampHistory([historyItem, ...stampHistory]);
  };

  const deleteFromHistory = (id) => {
    showAlert("Delete Stamp", "Are you sure?", () => {
      setStampHistory((prev) => prev.filter((item) => item.id !== id));
    });
  };

  const handleDateInput = (t) => {
    const cleanText = t.replace(/\D/g, "");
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
    if (formatted.length <= 10) setCustomDateText(formatted);
  };

  const handleTimeInput = (text) => {
    setCustomTime(text);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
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

  const handleUploadedStampClick = (stamp) => {
    return {
      type: "image",
      uri: stamp.uri,
    };
  };

  const formatDate = (option) => {
    const now = new Date();
    const date = now.toLocaleDateString("en-US");
    const time = now
      .toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(":00", "");

    if (option === "date") return date;
    if (option === "time") return time;
    if (option === "datetime") return `${date} ${time}`;
    if (option === "custom")
      return `${customDateText || "MM/DD/YYYY"} ${customTime || "HH:MM AM/PM"}`;
    return "";
  };

  const filteredStampHistory = stampHistory.filter(
    (item) => item.type === "stamp"
  );

  return {
    getTextSize,
    renderCircularStamp,
    renderNormalStamp,
    renderHistoryStampPreview,
    handleDateInput,
    handleTimeInput,
    pickImage,
    deleteUploadedStamp,
    handleUploadedStampClick,
    formatDate,
    loadStampHistory,
    saveToHistory,
    deleteFromHistory,
    filteredStampHistory,
  };
}
