import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function StampCreateTab({
  subject,
  setSubject,
  author,
  setAuthor,
  signedBy,
  setSignedBy,
  stampStyle,
  setStampStyle,
  color,
  setColor,
  dateTimeOption,
  setDateTimeOption,
  showDropdown,
  setShowDropdown,
  showCustomInput,
  setShowCustomInput,
  customDateText,
  setCustomDateText,
  customTime,
  setCustomTime,
  dateTimeOptions,
  handleDateInput,
  handleTimeInput,
  formatDate,
  renderCircularStamp,
  renderNormalStamp,
}) {
  return (
    <View>
      {/* Subject */}
      <Text className="mt-3 mb-1 font-semibold text-black">
        Your Company Name
      </Text>
      <TextInput
        value={subject}
        onChangeText={(text) => {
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
            <Text className="text-gray-500 font-normal">(Optional)</Text>
          </Text>
          <TextInput
            value={signedBy}
            onChangeText={(text) => {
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
                {dateTimeOptions.find((o) => o.key === dateTimeOption)?.label}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={20} color="#6B7280" />
            </TouchableOpacity>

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
                    className={`px-3 py-2 ${
                      dateTimeOption === option.key ? "bg-blue-50" : "bg-white"
                    }`}
                  >
                    <Text className="text-black">{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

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
      <Text className="mt-3 mb-1 font-semibold text-black">Stamp Style</Text>
      <View className="flex-row space-x-3 mb-3">
        <TouchableOpacity
          onPress={() => setStampStyle("normal")}
          className={`flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2 ${
            stampStyle === "normal"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-white"
          }`}
        >
          <MaterialIcons
            name="crop-landscape"
            size={20}
            color={stampStyle === "normal" ? "#3B82F6" : "#6B7280"}
          />
          <Text
            className={`font-semibold ${
              stampStyle === "normal" ? "text-blue-500" : "text-black"
            }`}
          >
            Normal
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setStampStyle("circle")}
          className={`flex-1 p-3 rounded-lg border-2 flex-row items-center justify-center space-x-2 ${
            stampStyle === "circle"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-white"
          }`}
        >
          <MaterialIcons
            name="radio-button-unchecked"
            size={20}
            color={stampStyle === "circle" ? "#3B82F6" : "#6B7280"}
          />
          <Text
            className={`font-semibold ${
              stampStyle === "circle" ? "text-blue-500" : "text-black"
            }`}
          >
            Circle
          </Text>
        </TouchableOpacity>
      </View>

      {/* Color Picker */}
      <Text className="mt-3 mb-1 font-semibold text-black">Color</Text>
      <View className="flex-row space-x-3">
        {["black", "#FF0000", "#0000FF", "#008000", "#800080"].map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setColor(c)}
            className={`w-8 h-8 rounded-full border-2 ${
              color === c ? "border-gray-800" : "border-gray-300"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </View>

      {/* Preview */}
      <Text className="mt-4 font-semibold text-black">Preview</Text>
      <View className="mt-2 items-center justify-center bg-gray-50 rounded-xl p-4">
        {stampStyle === "circle"
          ? renderCircularStamp()
          : renderNormalStamp()}
      </View>
    </View>
  );
}
