import { useMemo, useState, useRef, useEffect } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  PanResponder,
  Text,
  ToastAndroid,
  Dimensions,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as MediaLibrary from "expo-media-library";
import { captureRef } from "react-native-view-shot";

export default function DraggableSignature({
  signature,
  onChange,
  onDelete,
  isSelected,
  onSelect,
  pdfBounds,
  hideControls,
  isStatic = false, // Add support for static rendering (generation mode)
}) {
  // Debug log
  // console.log("DraggableSig Render:", { ... }); // Comment out debug logs if strict
  const [hidden, setHidden] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  // ... (rest of state items unchanged)
  const [controlsHidden, setControlsHidden] = useState(false);
  const [controlsPosition, setControlsPosition] = useState("top");
  const signatureRef = useRef(null);
  const contentRef = useRef(null);
  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;
  // Calculate controls position based on signature position
  useEffect(() => {
    if (!signature.position || !isSelected || controlsHidden) return;

    const signatureX = signature.position.x;
    const signatureY = signature.position.y;

    // Check if signature is near the edges of the screen
    const isNearTop = signatureY < 150;
    const isNearBottom = signatureY > screenHeight - 250;
    const isNearRight = signatureX > screenWidth - 250;
    const isNearLeft = signatureX < 150;

    // Determine where to position controls
    if (isNearTop) {
      setControlsPosition("bottom");
    } else if (isNearBottom) {
      setControlsPosition("top");
    } else if (isNearRight) {
      setControlsPosition("left");
    } else if (isNearLeft) {
      setControlsPosition("right");
    } else {
      setControlsPosition("top");
    }
  }, [
    signature.position,
    isSelected,
    controlsHidden,
    screenWidth,
    screenHeight,
  ]);

  // const panResponder = useMemo(
  //   () =>
  //     PanResponder.create({
  //       onStartShouldSetPanResponder: () => true,
  //       onPanResponderGrant: () => {
  //         onSelect?.(signature.id);
  //         setIsDragging(true);
  //         // Show controls again when signature is clicked/tapped
  //         setControlsHidden(false);
  //       },
  //       onPanResponderMove: (_, gestureState) => {
  //         if (isDragging) {
  //           const isCircleStamp =
  //             isTextStamp && isTextStamp.stampStyle === "circle";

  //           // Calculate actual content dimensions instead of using fixed box sizes
  //           let contentWidth = 280 * (signature.scale ?? 1);
  //           let contentHeight = 90 * (signature.scale ?? 1);

  //           if (isCircleStamp) {
  //             contentWidth = 200 * (signature.scale ?? 1);
  //             contentHeight = 200 * (signature.scale ?? 1);
  //           } else if (isImageStamp) {
  //             // For images, we'll use the actual image aspect ratio
  //             // This would need image dimensions which we don't have
  //             // Using the fixed box size as fallback
  //             contentWidth = 280 * (signature.scale ?? 1);
  //             contentHeight = 90 * (signature.scale ?? 1);
  //           }

  //           let newX = (signature.position?.x ?? 0) + gestureState.dx;
  //           let newY = (signature.position?.y ?? 0) + gestureState.dy;

  //           if (pdfBounds) {
  //             newX = Math.max(0, newX);
  //             newX = Math.min(pdfBounds.width - contentWidth, newX);
  //             newY = Math.max(0, newY);
  //             newY = Math.min(pdfBounds.height - contentHeight, newY);
  //           }

  //           onChange?.({ 
  //             ...signature,
  //             position: { x: newX, y: newY }, 
  //           });
  //         }
  //       },
  //       onPanResponderRelease: () => {
  //         setIsDragging(false);
  //       },
  //     }),
  //   [signature, onChange, onSelect, isDragging, pdfBounds]
  // );


  // -------------------- REPLACE panResponder with this --------------------
  const panResponder = useMemo(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        onSelect?.(signature.id);
        setIsDragging(true);
        setControlsHidden(false);
      },
      onPanResponderMove: (_, gestureState) => {
        // Use the latest signature prop (closing over it from dependencies)
        // and only do work while dragging
        if (!isDragging) return;

        // Determine the content size (Rectangle for normal, Circle for circle stamp)
        const isCircleStamp = isTextStamp && isTextStamp.stampStyle === "circle";
        let contentWidth = 280 * (signature.scale ?? 1);
        let contentHeight = 100 * (signature.scale ?? 1);

        if (isCircleStamp) {
          contentWidth = 200 * (signature.scale ?? 1);
          contentHeight = 200 * (signature.scale ?? 1);
        } else if (isImageStamp) {
          contentWidth = 200 * (signature.scale ?? 1);
          contentHeight = 200 * (signature.scale ?? 1);
        }

        // Calculate new absolute on-screen position
        let newX = (signature.position?.x ?? 0) + gestureState.dx;
        let newY = (signature.position?.y ?? 0) + gestureState.dy;

        // If pdfBounds provided, clamp within it
        let clampedX = newX;
        let clampedY = newY;
        if (pdfBounds && typeof pdfBounds.width === "number" && typeof pdfBounds.height === "number") {
          clampedX = Math.max(0, clampedX);
          clampedX = Math.min(Math.max(0, pdfBounds.width - contentWidth), clampedX);
          clampedY = Math.max(0, clampedY);
          clampedY = Math.min(Math.max(0, pdfBounds.height - contentHeight), clampedY);
        }

        // Compute normalized coordinates relative to pdfBounds (if available), otherwise fallback to screen dims
        let normX = 0;
        let normY = 0;
        if (pdfBounds && pdfBounds.width && pdfBounds.height) {
          normX = Math.max(0, Math.min(1, clampedX / pdfBounds.width));
          normY = Math.max(0, Math.min(1, clampedY / pdfBounds.height));
        } else {
          // graceful fallback: use window size so we still return something sensible
          normX = Math.max(0, Math.min(1, clampedX / screenWidth));
          normY = Math.max(0, Math.min(1, clampedY / screenHeight));
        }

        // Update parent with both absolute position (for UI) and normalized coords (for pdf-lib)
        onChange?.({
          ...signature,
          position: { x: Math.round(clampedX), y: Math.round(clampedY) },
          normX,
          normY,
        });
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
      },
    });
  }, [signature, onChange, onSelect, isDragging, pdfBounds, isTextStamp, isImageStamp, screenWidth, screenHeight]);



  const rawSig = signature?.signature;

  const isTextStamp = useMemo(() => {
    if (!rawSig) return null;
    if (typeof rawSig === "object" && rawSig.type === "stamp") return rawSig;
    if (typeof rawSig === "string") {
      const trimmed = rawSig.trim();
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed?.type === "stamp") return parsed;
        } catch { }
      }
    }
    return null;
  }, [rawSig]);

  const { isImageStamp, imageSource } = useMemo(() => {
    if (!rawSig) return { isImageStamp: false, imageSource: null };

    if (typeof rawSig === "object" && rawSig.type === "image" && rawSig.uri) {
      return { isImageStamp: true, imageSource: { uri: rawSig.uri } };
    }

    if (typeof rawSig === "object" && typeof rawSig.uri === "string") {
      return { isImageStamp: true, imageSource: { uri: rawSig.uri } };
    }

    if (typeof rawSig === "string") {
      const s = rawSig.trim();
      const schemeMatch = s.match(/^[a-z0-9+-]+:/i);
      const acceptedSchemes = [
        "file:",
        "content:",
        "http:",
        "https:",
        "data:",
        "blob:",
        "ph:",
        "assets-library:",
      ];
      if (schemeMatch) {
        const scheme = schemeMatch[0].toLowerCase();
        if (acceptedSchemes.includes(scheme)) {
          return { isImageStamp: true, imageSource: { uri: s } };
        }
      }
      if (s.startsWith("/")) {
        return { isImageStamp: true, imageSource: { uri: s } };
      }
    }

    return { isImageStamp: false, imageSource: null };
  }, [rawSig]);

  const getTextSize = (text, maxLength, baseSize) => {
    if (!text) return baseSize;
    const ratio = Math.min(1, maxLength / text.length);
    return Math.max(baseSize * 0.6, baseSize * ratio);
  };

  const renderCircularStamp = (stampData, scale = 1) => {
    const companyName = (stampData.subject || "COMPANY PVT LTD").toUpperCase();
    const color = stampData.color || "black";
    const authorName = stampData.author || "Authorised Signatory";

    const companyFontSize = getTextSize(companyName, 20, 11) * scale;
    const authorFontSize = getTextSize(authorName, 15, 9) * scale;

    const companyChars = companyName.split("");
    const totalChars = companyChars.length;
    const radius = 70 * scale;
    const centerX = 100 * scale;
    const centerY = 100 * scale;

    return (
      <View
        ref={contentRef}
        style={{
          alignItems: "center",
          justifyContent: "center",
          width: 200 * scale,
          height: 200 * scale,
        }}
      >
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
        {companyChars.map((char, index) => {
          const starGapAngle = 0.6;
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
        <View
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            justifyContent: "center",
            alignItems: "center",
            transform: [
              { translateX: -60 * scale },
              { translateY: -10 * scale },
            ],
            width: 120 * scale,
          }}
        >
          <Text
            style={{
              color: color,
              fontSize: authorFontSize,
              fontWeight: "600",
              textAlign: "center",
              lineHeight: authorFontSize * 1.2,
            }}
          >
            {authorName}
          </Text>
        </View>
        <Text
          style={{
            position: "absolute",
            bottom: 20 * scale,
            left: 92 * scale,
            color: color,
            fontSize: 16 * scale,
            fontWeight: "bold",
          }}
        >
          ★
        </Text>
      </View>
    );
  };

  const renderNormalStamp = (stampData, scale = 1) => {
    const companyName = stampData.subject || "YOUR COMPANY NAME HERE";
    const authorName = stampData.author || "Authorised Signatory";
    const signedByName = stampData.signedBy || "";
    const color = stampData.color || "black";

    const companyFontSize = getTextSize(companyName, 25, 14) * scale;
    const authorFontSize = getTextSize(authorName, 20, 12) * scale;

    return (
      <View ref={contentRef} style={{ alignItems: "center" }}>
        <View
          style={{
            borderWidth: 2 * scale,
            borderStyle: "solid",
            borderColor: color,
            padding: 16 * scale,
            minWidth: 280 * scale,
            minHeight: 100 * scale,
            backgroundColor: "transparent",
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
              top: 8 * scale,
              left: 8 * scale,
              right: 8 * scale,
            }}
            numberOfLines={2}
            ellipsizeMode="tail"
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
              bottom: 8 * scale,
              right: 8 * scale,
            }}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {authorName}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-end",
            width: 280 * scale,
            marginTop: 4 * scale,
            paddingHorizontal: 4 * scale,
          }}
        >
          {stampData.dateTime && (
            <Text
              style={{
                color: color,
                fontSize: 10 * scale,
                fontWeight: "500",
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {stampData.dateTime}
            </Text>
          )}
          {signedByName && (
            <Text
              style={{
                color: color,
                fontSize: 10 * scale,
                fontWeight: "500",
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {signedByName}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const handleDownload = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();

      if (status !== "granted") {
        // User explicitly denied permission
        return;
      }

      // Proceed with download operations
      const uri = await captureRef(signatureRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
      });

      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync("Signatures", asset, false);

      ToastAndroid.show("Signature downloaded to gallery", ToastAndroid.SHORT);
    } catch (error) {
      // Check if error is related to permission
      const errorMessage = error.message || error.toString();
      const isPermissionError =
        errorMessage.includes("grant") ||
        errorMessage.includes("permission") ||
        errorMessage.includes("Permission") ||
        errorMessage.includes("DENIED");

      if (!isPermissionError) {
        console.error("Download error:", error);
        ToastAndroid.show("Download failed", ToastAndroid.SHORT);
      }
      // Silent handling for permission errors
    }
  };

  const handleTickPress = () => {
    setControlsHidden(true);
  };

  if (!signature || hidden) return null;

  const isCircleStamp = isTextStamp && isTextStamp.stampStyle === "circle";
  const showControls = isSelected && !hideControls && !controlsHidden;

  // Determine controls position style
  const getControlsPositionStyle = () => {
    switch (controlsPosition) {
      case "bottom":
        return { top: "100%", marginTop: 8, left: 0 };
      case "left":
        return {
          right: "0%",
          marginRight: 8,
          top: "10%",
          transform: [{ translateY: -50 }],
        };
      case "right":
        return {
          left: "0%",
          marginLeft: 8,
          top: "5%",
          transform: [{ translateY: -50 }],
        };
      default: // top
        return { bottom: "100%", marginBottom: 8, left: 0 };
    }
  };

  return (
    <View
      {...panResponder.panHandlers}
      style={{
        position: isStatic ? "relative" : "absolute",
        left: isStatic ? undefined : (signature.position?.x ?? 0),
        top: isStatic ? undefined : (signature.position?.y ?? 0),
        transform: [{ rotate: `${signature.rotate ?? 0}deg` }],
        zIndex: isSelected ? 1000 : 999,
        alignSelf: isStatic ? "flex-start" : undefined, // Ensure it doesn't stretch
      }}
    >
      {/* FIXED: Border now wraps only the content */}
      <View
        ref={signatureRef}
        style={{
          borderWidth: showControls ? 0.5 : 0,
          borderColor: showControls ? "#007AFF" : "transparent",
          borderRadius: 8,
          alignSelf: "flex-start",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {isTextStamp ? (
          <View className="justify-center items-center">
            {isCircleStamp
              ? renderCircularStamp(isTextStamp, signature.scale ?? 1)
              : renderNormalStamp(isTextStamp, signature.scale ?? 1)}
          </View>
        ) : isImageStamp && imageSource ? (
          <Image
            source={imageSource}
            resizeMode="contain"
            style={{
              width: 200 * (signature.scale ?? 1),
              height: 200 * (signature.scale ?? 1),
            }}
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-gray-200">
            <Text className="text-xs text-red-500">Invalid Stamp</Text>
          </View>
        )}
      </View>

      {showControls && (
        <View
          className="absolute flex-row bg-white rounded-2xl border border-gray-200 shadow-lg px-1 py-1"
          style={getControlsPositionStyle()}
        >
          <TouchableOpacity
            onPress={() =>
              onChange?.({
                ...signature,
                rotate: (signature.rotate ?? 0) - 15,
              })
            }
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="rotate-left" size={18} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              onChange?.({
                ...signature,
                rotate: (signature.rotate ?? 0) + 15,
              })
            }
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="rotate-right" size={18} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              onChange?.({
                ...signature,
                scale: Math.max(0.3, (signature.scale ?? 1) - 0.1),
              })
            }
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="remove" size={18} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              onChange?.({
                ...signature,
                scale: Math.min(2.0, (signature.scale ?? 1) + 0.1),
              })
            }
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="add" size={18} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDownload}
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="download" size={18} color="#34C759" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleTickPress}
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="check" size={18} color="#34C759" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              onDelete?.(signature.id);
              setHidden(true);
            }}
            className="px-3 py-2 rounded-xl"
          >
            <MaterialIcons name="delete" size={18} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
