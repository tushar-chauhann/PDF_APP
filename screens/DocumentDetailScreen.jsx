import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { API_BASE_URL } from "@env";
import { getUserData } from "../utils/localStorage";

import DocumentDetailHeader from "../components/DocumentDetail/DocumentDetailHeader";
import DocumentOwnerCard from "../components/DocumentDetail/DocumentOwnerCard";
import StatusBadge from "../components/DocumentDetail/StatusBadge";

import useDocumentFetcher from "../hooks/useDocumentFetcher";
import useEmailForm from "../hooks/useEmailForm";
import { formatDate } from "../utils/formatDate";
import { getStatusBadgeStyles } from "../utils/statusUtils";
import CustomAlert from "../components/CustomAlert";

export default function DocumentDetailScreen({ route }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { doc } = route.params || {};
  const documentId = doc?.id;

  const { documentData, completedReceivers } = useDocumentFetcher(documentId);

  const currentDoc = documentData || doc;

  if (!currentDoc) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-black">No document selected</Text>
      </View>
    );
  }

  // EMAIL HOOK
  const { emails, emailInput, setEmailInput, addEmail, removeEmail } =
    useEmailForm();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const status = (currentDoc.status || "draft").toLowerCase();
  const { color: badgeColor, text: badgeText } = getStatusBadgeStyles(status);

  const createdDate = currentDoc.uploadedAt || currentDoc.createdAt || null;
  const sentDate = currentDoc.sentAt || null;

  const expirationDate = sentDate
    ? new Date(new Date(sentDate).getTime() + 60 * 24 * 60 * 60 * 1000)
    : null;

  const uploaderName =
    currentDoc.uploaderName || currentDoc.senderEmail || "User";

  const fileName = currentDoc.fileName || currentDoc.name;

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertConfirm, setAlertConfirm] = useState(() => {});

  const showCustomAlert = (title, message, onConfirm = () => {}) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertConfirm(() => onConfirm);
    setAlertVisible(true);
  };

  const sendEmail = async () => {
    if (!emails.length || !subject || !message) {
      showCustomAlert("Error", "Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const user = await getUserData();
      const token = user?.token;

      const url = `${API_BASE_URL}/api/send-email`;

      const body = new FormData();
      body.append("to", emails.join(","));
      body.append("subject", subject);
      body.append("message", message);
      body.append("documentId", currentDoc.id);

      const res = await axios.post(url, body, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const data = res.data;

      if (!res.status || res.status < 200 || res.status >= 300) {
        showCustomAlert("Error", data.message || "Failed to send");
        return;
      }

      showCustomAlert("Success", "Document sent successfully!", () => {
        navigation.navigate("Tabs", { screen: "Home" });
      });
    } catch (err) {
      showCustomAlert("Error", "Network error");
      console.log("Send Email Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      className="flex-1 bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {/* REFACTORED HEADER */}
      <DocumentDetailHeader onBack={() => navigation.goBack()} />

      <ScrollView className="px-4 pt-4">
        {/* OWNER CARD */}
        <DocumentOwnerCard uploaderName={uploaderName} />

        {/* SIGNED BY */}
        {status === "completed" && completedReceivers.length > 0 && (
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-base font-semibold">Signed By</Text>
            <Text className="text-black text-sm font-medium text-right">
              {completedReceivers.join(", ")}
            </Text>
          </View>
        )}

        {/* STATUS */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-semibold">Status</Text>

          {/* REFACTORED STATUS BADGE */}
          <StatusBadge color={badgeColor} text={badgeText} />
        </View>

        {/* CREATED */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-semibold">Created</Text>
          <Text className="text-gray-500 text-sm">
            {formatDate(createdDate)}
          </Text>
        </View>

        {/* EXPIRATION */}
        {status === "sent" && (
          <View className="bg-[#FFF1E6] p-4 rounded-xl mb-6">
            <Text className="font-semibold mb-1 text-base">Expiration</Text>
            <Text className="text-gray-700">
              Sent document expires in 60 days
            </Text>
            <Text className="text-gray-600 mt-1 text-xs">
              {expirationDate?.toDateString()}
            </Text>
          </View>
        )}
 
        {/* FILE NAME */}
        <Text className="text-base font-semibold mb-1">File</Text>
        <Text className="text-sm text-black font-medium mb-6">{fileName}</Text>

        {/* SEND FORM (DRAFT ONLY) */}
        {status === "draft" && (
          <>
            {/* EMAIL INPUT */}
            <Text className="text-base font-semibold mb-2">To</Text>

            <View className="border border-gray-300 rounded-xl p-2 mb-4 flex-row flex-wrap items-center">
              {emails.map((email, index) => (
                <View
                  key={index}
                  className="flex-row items-center bg-[#EEF2FF] px-3 py-1 rounded-full mr-2 mb-2"
                >
                  <Text className="text-sm mr-2 text-black">{email}</Text>
                  <TouchableOpacity onPress={() => removeEmail(email)}>
                    <MaterialIcons name="close" size={14} color="#333" />
                  </TouchableOpacity>
                </View>
              ))}

              <TextInput
                value={emailInput}
                onChangeText={(text) => {
                  if (text.includes(",") || text.includes(" ")) {
                    addEmail(text.replace(",", "").trim());
                  } else {
                    setEmailInput(text);
                  }
                }}
                onSubmitEditing={() => addEmail(emailInput)}
                placeholder="Add recipient"
                className="min-w-[120px] p-1 text-sm"
                style={{ flex: 1 }}
              />
            </View>

            {/* SUBJECT */}
            <Text className="text-base font-semibold mb-2">Subject</Text>
            <TextInput
              value={subject}
              onChangeText={setSubject}
              className="border border-gray-300 rounded-xl p-3 mb-4"
              placeholder="Enter subject"
            />

            {/* MESSAGE */}
            <Text className="text-base font-semibold mb-2">Comment</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              className="border border-gray-300 rounded-xl p-3 h-32 mb-5"
              placeholder="Write here"
              multiline
              style={{ textAlignVertical: "top" }}
            />

            {/* SEND BUTTON */}
            <TouchableOpacity
              onPress={sendEmail}
              disabled={loading}
              className="bg-[#232B52] p-3 rounded-full mb-10"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white text-center font-semibold">
                  Send Document
                </Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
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
