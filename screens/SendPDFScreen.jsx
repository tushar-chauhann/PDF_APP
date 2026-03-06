import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { getUserData } from "../utils/localStorage";
import { API_BASE_URL } from "@env";
import Navbar from "../components/Navbar";
import axios from "axios";
import CustomAlert from "../components/CustomAlert";

export default function SendPDFScreen({ navigation, route }) {
  // If opened from DocumentDetailScreen (pre-attached PDF)
  const passedDocId = route?.params?.docId || null;
  const passedFileUrl = route?.params?.fileUrl || null;
  const passedFileName = route?.params?.fileName || null;

  // If user opened from TAB → allow file picking
  const [file, setFile] = useState(
    passedFileUrl
      ? {
        uri: passedFileUrl,
        name: passedFileName,
        type: "application/pdf",
      }
      : null
  );

  const [docId, setDocId] = useState(passedDocId);

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => { });

  const showCustomAlert = (title, message, onConfirm = () => { }) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  // PICK PDF — Only if NOT passed from previous screen
  const pickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
      });

      if (res.canceled) return;

      const f = res.assets[0];

      setFile({
        uri: f.uri,
        name: f.name,
        type: "application/pdf",
      });

      // If user picks file manually → docId null (no DB link)
      setDocId(null);
    } catch (e) {
      console.log("FILE PICK ERROR:", e);
    }
  };

  const sendEmail = async () => {
    if (!to.trim()) {
      showCustomAlert("Error", "Please enter recipient email");
      return;
    }

    // Default subject if empty
    const finalSubject = subject.trim() || "Document Shared via PDF Scanner";
    const finalMessage = message.trim() || " "; // Ensure not empty string if backend rejects it but effectively empty

    if (!file) {
      showCustomAlert("Error", "Pick a PDF file first");
      return;
    }

    try {
      setLoading(true);

      const user = await getUserData();
      const token = user?.token;

      const url = `${API_BASE_URL}/api/send-email`;

      const formData = new FormData();
      formData.append("to", to);
      formData.append("subject", finalSubject);
      formData.append("message", finalMessage);

      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: "application/pdf",
      });

      if (docId) formData.append("docId", docId);

      const res = await axios.post(url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const data = res.data;

      if (!res.status || res.status < 200 || res.status >= 300) {
        showCustomAlert("Error", data.message || "Failed to send email");
        setLoading(false);
        return;
      }

      showCustomAlert("Success", "Email sent successfully!", () => {
        navigation.goBack();
      });
    } catch (err) {
      showCustomAlert("Error", "Network request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <Navbar title="Send PDF" />

      <View className="px-5 mt-4">
        <Text className="text-black font-semibold mb-1">To</Text>
        <TextInput
          value={to}
          onChangeText={setTo}
          className="border border-gray-300 rounded-xl p-3 mb-4 bg-white"
          placeholder="Recipient email"
          placeholderTextColor="#9ca3af"
        />

        <Text className="text-black font-semibold mb-1">Subject</Text>
        <TextInput
          value={subject}
          onChangeText={setSubject}
          className="border border-gray-300 rounded-xl p-3 mb-4 bg-white"
          placeholder="Enter subject"
          placeholderTextColor="#9ca3af"
        />

        <Text className="text-black font-semibold mb-1">Message</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          className="border border-gray-300 rounded-xl p-3 h-32 mb-4 bg-white"
          placeholder="Write Here"
          placeholderTextColor="#9ca3af"
          multiline
          style={{ textAlignVertical: "top" }}
        />

        {/* FILE BOX */}
        <TouchableOpacity
          onPress={!passedFileUrl ? pickFile : null}
          className="bg-gray-100 p-3 rounded-xl mb-4"
        >
          <Text className="text-black font-semibold">
            {file ? "Attached File:" : "Pick PDF File"}
          </Text>
          {file && (
            <Text className="text-gray-700 mt-1 text-sm">{file.name}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={sendEmail}
          disabled={loading}
          className="p-3 rounded-full border border-[#232B52] mb-5"
        >
          {loading ? (
            <ActivityIndicator color="#232B52" />
          ) : (
            <Text className="text-[#232B52] text-center font-semibold">
              Send Document
            </Text>
          )}
        </TouchableOpacity>

        <View className="bg-red-900 rounded-xl p-4 mt-2">
          <Text className="text-white font-semibold text-lg">Warning</Text>
          <Text className="text-white/70 text-sm mt-1">
            Sent document expires in 60 days
          </Text>
          <Text className="text-white/70 text-xs mt-1">Secure Transfer</Text>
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
        theme={{
          card: "#fff",
          text: "#000",
          subtext: "#777",
        }}
      />
    </View>
  );
}
