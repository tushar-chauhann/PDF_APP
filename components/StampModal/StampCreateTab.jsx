import { View, Text, TextInput } from "react-native";
import StampStyleSelector from "./StampStyleSelector";
import StampColorPicker from "./StampColorPicker";
import DateTimeSelector from "./DateTimeSelector";
import StampPreview from "./StampPreview";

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
    customTime,
    dateTimeOptions,
    handleDateInput,
    handleTimeInput,
    formatDate,
    getTextSize,
    theme = {}
}) {
    return (
        <View>
            {/* Subject */}
            <Text className="mt-3 mb-1 font-semibold" style={{ color: theme.text }}>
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
                placeholderTextColor={theme.subtext || "#9CA3AF"}
                className="border rounded-lg px-3 py-2"
                style={{
                    borderColor: theme.border,
                    color: theme.text,
                    backgroundColor: theme.background
                }}
            />

            {/* Author */}
            <Text className="mt-3 mb-1 font-semibold" style={{ color: theme.text }}>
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
                placeholderTextColor={theme.subtext || "#9CA3AF"}
                className="border rounded-lg px-3 py-2"
                style={{
                    borderColor: theme.border,
                    color: theme.text,
                    backgroundColor: theme.background
                }}
            />

            {/* Signed By */}
            {stampStyle !== "circle" && (
                <>
                    <Text className="mt-3 mb-1 font-semibold" style={{ color: theme.text }}>
                        Signed By{" "}
                        <Text className="font-normal" style={{ color: theme.subtext }}>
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
                        placeholderTextColor={theme.subtext || "#9CA3AF"}
                        className="border rounded-lg px-3 py-2"
                        style={{
                            borderColor: theme.border,
                            color: theme.text,
                            backgroundColor: theme.background
                        }}
                    />
                </>
            )}

            {/* Date & Time */}
            {stampStyle !== "circle" && (
                <DateTimeSelector
                    dateTimeOption={dateTimeOption}
                    setDateTimeOption={setDateTimeOption}
                    showDropdown={showDropdown}
                    setShowDropdown={setShowDropdown}
                    showCustomInput={showCustomInput}
                    setShowCustomInput={setShowCustomInput}
                    customDateText={customDateText}
                    customTime={customTime}
                    dateTimeOptions={dateTimeOptions}
                    handleDateInput={handleDateInput}
                    handleTimeInput={handleTimeInput}
                    theme={theme}
                />
            )}

            {/* Stamp Style */}
            <StampStyleSelector
                stampStyle={stampStyle}
                setStampStyle={setStampStyle}
                theme={theme}
            />

            {/* Color Picker */}
            <StampColorPicker
                color={color}
                setColor={setColor}
                theme={theme}
            />

            {/* Preview */}
            <Text className="mt-4 font-semibold" style={{ color: theme.text }}>
                Preview
            </Text>
            <View
                className="mt-2 items-center justify-center rounded-xl p-4"
                style={{ backgroundColor: "#fff" }}
            >
                <StampPreview
                    type={stampStyle === "circle" ? "circle" : "normal"}
                    subject={subject}
                    author={author}
                    signedBy={signedBy}
                    color={color}
                    dateTime={dateTimeOption !== "none" ? formatDate(dateTimeOption) : null}
                    scale={1}
                    getTextSize={getTextSize}
                    theme={theme}
                />
            </View>
        </View>
    );
}
