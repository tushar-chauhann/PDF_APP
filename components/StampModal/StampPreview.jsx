import { View, Text } from "react-native";

export default function StampPreview({
    type = "normal", // "normal" or "circle"
    subject,
    author,
    signedBy,
    color,
    dateTime,
    scale = 1,
    getTextSize,
    theme = {}
}) {
    if (type === "circle") {
        return renderCircularStamp();
    } else {
        return renderNormalStamp();
    }

    function renderCircularStamp() {
        const companyName = (subject || "COMPANY PVT. LTD.").toUpperCase();
        const authorName = author || "Authorised Signatory";

        const companyFontSize = getTextSize(companyName, 20, 10) * scale;
        const authorFontSize = getTextSize(authorName, 15, 9) * scale;

        const companyChars = companyName.split("");
        const totalChars = companyChars.length;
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
                        borderColor: color,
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
                        borderColor: color,
                        top: 40 * scale,
                        left: 40 * scale,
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
                                left: x - 6 * scale,
                                top: y - 8 * scale,
                                fontSize: companyFontSize,
                                fontWeight: "bold",
                                color: color,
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
                            color: color,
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
                        color: color,
                        fontSize: 16 * scale,
                        fontWeight: "bold",
                    }}
                >
                    ★
                </Text>
            </View>
        );
    }

    function renderNormalStamp() {
        const companyName = subject || "YOUR COMPANY NAME HERE";
        const authorName = author || "Authorised Signatory";
        const signedByName = signedBy || "Signed By";

        const companyFontSize = getTextSize(companyName, 25, 14) * scale;
        const authorFontSize = getTextSize(authorName, 20, 12) * scale;

        return (
            <View style={{ alignItems: scale === 1 ? "center" : "flex-start" }}>
                {/* Main stamp container - Rectangular like old code */}
                <View
                    style={{
                        borderWidth: 2 * scale,
                        borderStyle: "solid",
                        borderColor: color,
                        padding: scale === 1 ? 16 : 12 * scale,
                        minWidth: scale === 1 ? 280 : 280 * scale,
                        minHeight: scale === 1 ? 100 : 80 * scale,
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
                            top: 8 * scale,
                            left: 8 * scale,
                            right: 8 * scale,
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
                            bottom: 8 * scale,
                            right: 8 * scale,
                        }}
                    >
                        {authorName}
                    </Text>
                </View>

                {/* Date/Time and Signed By - only for full scale */}
                {scale === 1 && (
                    <View className="flex-row justify-between items-end w-[280px] mt-1 px-1">
                        {dateTime && (
                            <Text style={{ color, fontSize: 10, fontWeight: "500" }}>
                                {dateTime}
                            </Text>
                        )}
                        {signedBy && (
                            <Text style={{ color, fontSize: 10, fontWeight: "500" }}>
                                {signedByName}
                            </Text>
                        )}
                    </View>
                )}
            </View>
        );
    }

}
