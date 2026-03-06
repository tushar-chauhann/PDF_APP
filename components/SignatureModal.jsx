import { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  Image,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import Signature from "react-native-signature-canvas";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { WebView } from "react-native-webview";
import * as FileSystem from "expo-file-system";
import CustomAlert from "./CustomAlert";

import TypeTab from "./TypeTab";
import DrawTab from "./DrawTab";
import UploadTab from "./UploadTab";
import useSignatureWebEngine from "../hooks/useSignatureWebEngine";

import { fonts } from "./signature/fonts";

export default function SignatureModal({ visible, onClose, onSave, theme = {} }) {
  const [tab, setTab] = useState("type");
  const [color, setColor] = useState("#000000"); // Keep black as default ink for now, or use theme.text if preferred for signature color
  // ... (rest of state items unchanged)
  // Note: I am NOT replacing all hooks, just the top imports and SignatureModal definition start to avoid erasing hooks.
  // Wait, I need to match carefully.
  // I will replace from imports down to processSignatureImage end if possible, or do two replaces.
  // Let's replace just imports first.

  // ... (rest of state items unchanged)

  // Note: For brevity in this replacement, assume state hooks are same as original. 
  // I will just replace the render part mostly or the whole file if safe. 
  // Given complexity, I will try to map the top signature and render function. 
  // But since I need to keep state, I'll use the original state setup.

  const [width, setWidth] = useState(4);

  const [typedText, setTypedText] = useState("");
  const [fontIdx, setFontIdx] = useState(0);

  const padRef = useRef(null);
  const [padData, setPadData] = useState("");
  const signatureDataRef = useRef("");
  const [isSignatureDrawn, setIsSignatureDrawn] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  const [signatureStyle, setSignatureStyle] = useState({
    penColor: "#000000",
    minWidth: 4,
    maxWidth: 4,
    dotSize: 4,
  });

  const signatureCacheRef = useRef({
    data: "",
    color: "#000000",
    width: 4,
  });

  const [pickedUri, setPickedUri] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const webviewRef = useRef(null);

  // ------------------ Extracted into Hook ------------------
  const { webviewHtml, runWebTask, onWebViewMessage } = useSignatureWebEngine(
    webviewRef,
    onSave,
    onClose,
    color,
    width,
    setProcessedImage,
    setIsProcessing
  );
  // ----------------------------------------------------------

  const showCustomAlert = (title, message, onConfirm = () => { }) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const processSignatureImage = async (uri) => {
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
      setProcessedImage(uri);
    }
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showCustomAlert(
        "Permission required",
        "Please allow photo library access."
      );
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: true,
      // aspect: [4, 1], // Removed for freeform cropping
    });

    if (!r.canceled) {
      setPickedUri(r.assets[0].uri);
      setProcessedImage(null);
      processSignatureImage(r.assets[0].uri);
    }
  };

  const openCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      showCustomAlert("Permission required", "Please allow camera access.");
      return;
    }
    const r = await ImagePicker.launchCameraAsync({
      quality: 1,
      allowsEditing: true,
      // aspect: [4, 1], // Removed for freeform cropping
    });
    if (!r.canceled) {
      setPickedUri(r.assets[0].uri);
      setProcessedImage(null);
      processSignatureImage(r.assets[0].uri);
    }
  };

  const handleSave = () => {
    let finalSignature = null;

    if (tab === "draw") {
      if (!padData) {
        padRef.current?.readSignature();
        return;
      }
      finalSignature = padData;
    }

    if (tab === "type") {
      if (!typedText.trim()) {
        showCustomAlert("Signature required");
        return;
      }

      const currentFont = fonts[fontIdx] || fonts[0];

      runWebTask("type", {
        text: typedText.trim(),
        color,
        fontFamily: currentFont.fontFamily,
        fontWeight: currentFont.fontWeight,
        width: 1400,
        height: 500,
      });

      return;
    }

    if (tab === "upload" || tab === "camera") {
      finalSignature = processedImage || pickedUri;
    }

    if (!finalSignature) return;

    onSave(finalSignature, color, width, null);
    onClose();
  };

  const handleSignatureOK = (data) => {
    signatureDataRef.current = data;
    signatureCacheRef.current = { data, color, width };
    setPadData(data);
    setIsSignatureDrawn(true);
  };

  const handleSignatureEnd = (data) => {
    signatureDataRef.current = data;
    signatureCacheRef.current = { data, color, width };
    setPadData(data);
    setIsSignatureDrawn(true);
  };

  const clearAll = () => {
    if (tab === "type") {
      setTypedText("");
    } else if (tab === "draw") {
      padRef.current?.clearSignature();
      setPadData("");
      signatureDataRef.current = "";
      signatureCacheRef.current = { data: "", color: "#000000", width: 4 };
      setIsSignatureDrawn(false);
    } else {
      setPickedUri(null);
      setProcessedImage(null);
    }
  };

  useEffect(() => {
    if (tab === "draw") {
      setSignatureStyle({
        penColor: color,
        minWidth: width,
        maxWidth: width,
        dotSize: width,
      });

      if (
        isSignatureDrawn &&
        padRef.current &&
        signatureCacheRef.current.data
      ) {
        const currentSignature = signatureCacheRef.current.data;

        signatureCacheRef.current = {
          data: currentSignature,
          color,
          width,
        };

        setTimeout(() => {
          if (padRef.current && currentSignature) {
            padRef.current.clearSignature();
            padRef.current.fromDataURL(currentSignature);
          }
        }, 50);
      }
    }
  }, [width, color, tab, isSignatureDrawn]);

  useEffect(() => {
    if (!visible) return;

    setTab("type");
    setColor("#000000");
    setWidth(4);
    setTypedText("");
    setFontIdx(0);
    setPadData("");
    setPickedUri(null);
    setProcessedImage(null);
    setIsProcessing(false);

    signatureDataRef.current = "";
    signatureCacheRef.current = { data: "", color: "#000000", width: 4 };
    setIsSignatureDrawn(false);

    setSignatureStyle({
      penColor: "#000000",
      minWidth: 4,
      maxWidth: 4,
      dotSize: 4,
    });
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-center items-center">
        <WebView
          ref={webviewRef}
          source={{ html: webviewHtml }}
          onMessage={onWebViewMessage}
          style={{
            width: 1,
            height: 1,
            opacity: 0,
            position: "absolute",
          }}
        />

        <View
          className="w-[94%] h-[85%] rounded-2xl overflow-hidden"
          style={{ backgroundColor: theme.card || "#fff" }}
        >
          {/* Header */}
          <View
            className="flex-row items-center justify-between px-3 py-2 border-b"
            style={{ borderColor: theme.border || "rgba(0,0,0,0.1)" }}
          >
            <Text className="text-base font-bold" style={{ color: theme.text }}>
              Create signature
            </Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <MaterialIcons name="close" size={24} color={theme.icon || "#111"} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View className="px-3 py-2">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {[
                  { key: "type", label: "Type", icon: "keyboard" },
                  { key: "draw", label: "Draw", icon: "gesture" },
                  { key: "upload", label: "Upload Image", icon: "image" },
                  { key: "camera", label: "Camera", icon: "photo-camera" },
                ].map((t) => (
                  <TouchableOpacity
                    key={t.key}
                    onPress={() => setTab(t.key)}
                    className={`flex-row items-center px-3 py-2 rounded-xl`}
                    style={{
                      backgroundColor: tab === t.key ? theme.secondary + "20" : theme.background, // 20 opacity for active
                    }}
                  >
                    <MaterialIcons
                      name={t.icon}
                      size={18}
                      color={tab === t.key ? theme.secondary : theme.subtext}
                    />
                    <Text
                      className={`ml-1 text-sm`}
                      style={{ color: tab === t.key ? theme.secondary : theme.text }}
                    >
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* CONTENT */}
          <View className="flex-1 px-3 pb-2">
            {tab === "type" && (
              <TypeTab
                typedText={typedText}
                setTypedText={setTypedText}
                color={color}
                setColor={setColor}
                fontIdx={fontIdx}
                setFontIdx={setFontIdx}
                handleSave={handleSave}
                clearAll={clearAll}
                theme={theme}
              />
            )}

            {tab === "draw" && (
              <DrawTab
                color={color}
                setColor={setColor}
                width={width}
                setWidth={setWidth}
                signatureStyle={signatureStyle}
                padRef={padRef}
                handleSignatureOK={handleSignatureOK}
                handleSignatureEnd={handleSignatureEnd}
                handleSave={handleSave}
                clearAll={clearAll}
                theme={theme}
              />
            )}

            {(tab === "upload" || tab === "camera") && (
              <UploadTab
                tab={tab}
                pickFromLibrary={pickFromLibrary}
                openCamera={openCamera}
                isProcessing={isProcessing}
                processedImage={processedImage}
                pickedUri={pickedUri}
                handleSave={handleSave}
                clearAll={clearAll}
                theme={theme}
              />
            )}
          </View>
        </View>
      </View>
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onCancel={() => setAlertVisible(false)}
        onOk={() => {
          setAlertVisible(false);
          alertConfirm();
        }}
        theme={theme}
      />
    </Modal>
  );
}
