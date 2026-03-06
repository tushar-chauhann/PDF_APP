import React, { useState, useContext, useEffect } from "react";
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
import { AppContext } from "../context/AppContext";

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
  const { theme, darkMode } = useContext(AppContext);
  const { doc } = route.params || {};
  const documentId = doc?.id;

  const { documentData, completedReceivers } = useDocumentFetcher(documentId);

  const currentDoc = documentData || doc;

  //    Fetch user profile from backend API
  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { getProfile } = require("../utils/api");
        const profileData = await getProfile();
        if (profileData) {
          setUserProfile({
            name: profileData.name || profileData.username || "User",
            email: profileData.email || "",
            avatar: profileData.photo ? `${process.env.API_BASE_URL || ""}${profileData.photo}` : null,
          });
        }
      } catch (error) {
        console.error("Failed to fetch profile from API:", error);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchUserProfile();
  }, []);

  if (!currentDoc) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.background }}>
        <Text style={{ color: theme.text }}>No document selected</Text>
      </View>
    );
  }

  // EMAIL HOOK
  const { emails, emailInput, setEmailInput, addEmail, removeEmail } = useEmailForm();

  // State for form
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Custom Alert
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  const showCustomAlert = (title, message, onConfirm) => {
    setAlertConfig({ visible: true, title, message, onConfirm });
  };

  //    Track if document was sent
  const [documentSent, setDocumentSent] = useState(false);

  //    Cleanup draft document when user navigates back without sending
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', async (e) => {
      // If document was sent or user is continuing to PDF viewer, allow navigation
      if (documentSent) {
        return;
      }

      // If user is going back without sending, delete the draft document
      if (currentDoc?.id && currentDoc?.status === 'draft') {
        try {
          const { deleteDocument } = require('../utils/api');
          await deleteDocument(currentDoc.id);
          console.log('🗑️ Deleted unsent draft document:', currentDoc.id);
        } catch (error) {
          console.error('Failed to delete draft:', error);
        }
      }
    });

    return unsubscribe;
  }, [navigation, documentSent, currentDoc]);

  const status = (currentDoc.status || "draft").toLowerCase();
  const { color: badgeColor, text: badgeText } = getStatusBadgeStyles(status);

  const createdDate = currentDoc.uploadedAt || currentDoc.createdAt || null;
  const sentDate = currentDoc.sentAt || null;

  const expirationDate = sentDate
    ? new Date(new Date(sentDate).getTime() + 60 * 24 * 60 * 60 * 1000)
    : null;

  const uploaderName = userProfile?.name || currentDoc.uploaderName || currentDoc.senderEmail || "User";

  const fileName = currentDoc.fileName || currentDoc.name;

  return (
    <View
      className="flex-1"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: theme.background }}
    >
      {/* REFACTORED HEADER */}
      <DocumentDetailHeader onBack={() => navigation.goBack()} />

      <ScrollView className="px-4 pt-4">
        {/* OWNER CARD */}
        <DocumentOwnerCard
          uploaderName={uploaderName}
          userProfile={userProfile}
          loadingProfile={loadingProfile}
        />

        {/* SIGNED BY */}
        {status === "completed" && completedReceivers.length > 0 && (
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-base font-semibold" style={{ color: theme.text }}>Signed By</Text>
            <Text className="text-sm font-medium text-right" style={{ color: theme.text }}>
              {completedReceivers.join(", ")}
            </Text>
          </View>
        )}

        {/* STATUS */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-semibold" style={{ color: theme.text }}>Status</Text>

          {/* REFACTORED STATUS BADGE */}
          <StatusBadge color={badgeColor} text={badgeText} />
        </View>

        {/* CREATED */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-base font-semibold" style={{ color: theme.text }}>Created</Text>
          <Text className="text-sm" style={{ color: theme.subtext || "#666" }}>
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
        <Text className="text-base font-semibold mb-1" style={{ color: theme.text }}>File</Text>
        <Text className="text-sm font-medium mb-6" style={{ color: theme.text }}>{fileName}</Text>

        {/* SEND FORM (DRAFT ONLY) */}
        {status === "draft" && (
          <>
            {/* EMAIL INPUT */}
            <Text className="text-base font-semibold mb-2" style={{ color: theme.text }}>To</Text>

            <View
              className="border rounded-xl p-2 mb-4 flex-row flex-wrap items-center"
              style={{ borderColor: theme.border, backgroundColor: theme.card }}
            >
              {emails.map((email, index) => (
                <View
                  key={index}
                  className="flex-row items-center px-3 py-1 rounded-full mr-2 mb-2"
                  style={{ backgroundColor: darkMode ? "#444" : "#EEF2FF" }}
                >
                  <Text className="text-sm mr-2" style={{ color: theme.text }}>{email}</Text>
                  <TouchableOpacity onPress={() => {
                    console.log("🗑️ Removing email:", email);
                    removeEmail(email);
                  }}>
                    <MaterialIcons name="close" size={14} color={theme.text} />
                  </TouchableOpacity>
                </View>
              ))}

              <TextInput
                value={emailInput}
                onChangeText={(text) => {
                  console.log("📝 Email input changed:", text);
                  if (text.includes(",") || text.includes(" ")) {
                    const emailToAdd = text.replace(",", "").trim();
                    console.log("➕ Adding email from delimiter:", emailToAdd);
                    addEmail(emailToAdd);
                  } else {
                    setEmailInput(text);
                  }
                }}
                onSubmitEditing={() => {
                  console.log("⏎ Submit pressed, adding:", emailInput);
                  if (emailInput.trim()) {
                    addEmail(emailInput.trim());
                  }
                }}
                placeholder="Add recipient"
                placeholderTextColor={darkMode ? "#777" : "#999"}
                className="min-w-[120px] p-1 text-sm"
                style={{ flex: 1, color: theme.text }}
                returnKeyType="done"
              />
            </View>

            {/* SUBJECT */}
            <Text className="text-base font-semibold mb-2" style={{ color: theme.text }}>Subject</Text>
            <TextInput
              value={subject}
              onChangeText={setSubject}
              className="border rounded-xl p-3 mb-4"
              style={{ borderColor: theme.border, backgroundColor: theme.card, color: theme.text }}
              placeholder="Enter subject"
              placeholderTextColor={darkMode ? "#777" : "#999"}
            />

            {/* MESSAGE */}
            <Text className="text-base font-semibold mb-2" style={{ color: theme.text }}>Comment</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              className="border rounded-xl p-3 h-32 mb-5"
              style={{ borderColor: theme.border, backgroundColor: theme.card, color: theme.text, textAlignVertical: "top" }}
              placeholder="Write here"
              placeholderTextColor={darkMode ? "#777" : "#999"}
              multiline
            />

            {/* SEND BUTTON */}
            <TouchableOpacity
              onPress={async () => {
                console.log("📧 Send button pressed");
                console.log("Emails array:", emails);
                console.log("Email input field:", emailInput);

                // 🔥 PandaDoc-style: Auto-include typed email from input field
                const allEmails = [...emails];
                if (emailInput.trim()) {
                  allEmails.push(emailInput.trim());
                }

                console.log("Combined emails:", allEmails);

                // Check if we have any emails
                if (allEmails.length === 0) {
                  console.log("       No emails found");
                  showCustomAlert("Error", "Please add at least one recipient email.");
                  return;
                }

                console.log("     Emails validated, proceeding to send");
                setLoading(true);
                try {
                  const { sendDocumentToRecipients } = require("../utils/api");
                  const recipientEmails = allEmails.map((e) => e.trim()).filter(Boolean);
                  const emailSubject = subject.trim() || `Please sign ${currentDoc.fileName || "document"}`;
                  const emailMessage = message.trim() || "Please review and sign this document.";

                  console.log("📤 Sending to:", recipientEmails);

                  await sendDocumentToRecipients({
                    docId: currentDoc.id,
                    to: recipientEmails,
                    subject: emailSubject,
                    message: emailMessage,
                  });

                  setDocumentSent(true); //    Mark as sent to prevent deletion

                  showCustomAlert("Success", "Document sent successfully!", () => {
                    navigation.navigate("Tabs", { screen: "Home" });
                  });
                } catch (error) {
                  console.error("Send error:", error);
                  showCustomAlert("Error", error.message || "Failed to send document.");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              style={{
                backgroundColor: "#6366f1",
                padding: 16,
                borderRadius: 12,
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
                  Send Document
                </Text>
              )}
            </TouchableOpacity>

            {/* Continue without Sending */}
            <TouchableOpacity
              onPress={() => {
                console.log("   Continue without sending");
                setDocumentSent(true); //    Don't delete on back navigation
                navigation.navigate("PDFViewer", { doc: currentDoc });
              }}
              style={{
                alignItems: "center",
                paddingVertical: 12,
              }}
            >
              <Text style={{ color: "#6366f1", fontSize: 15, fontWeight: "500", textDecorationLine: "underline" }}>
                Continue without Sending
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        onOk={() => {
          setAlertConfig({ ...alertConfig, visible: false });
          if (alertConfig.onConfirm) alertConfig.onConfirm();
        }}
        onCancel={() => setAlertConfig({ ...alertConfig, visible: false })}
      />
    </View>
  );
}
