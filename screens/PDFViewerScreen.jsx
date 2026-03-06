import { useState, useEffect, useMemo, useContext, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ToastAndroid,
  ActivityIndicator,
  Modal,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { API_BASE_URL } from "@env";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import Pdf from "react-native-pdf";
import { AppContext } from "../context/AppContext";
import { getToken, markDocumentOpened } from "../utils/api"; //   added
import { completeDocument } from "../utils/api";

// NEW extracted components
import PDFViewerHeader from "../components/PDFView/PDFViewerHeader";
import LoadingOverlay from "../components/PDFView/LoadingOverlay";
import PDFErrorRetry from "../components/PDFView/PDFErrorRetry";
import StarToggleButton from "../components/PDFView/StarToggleButton";
import PDFPageDots from "../components/PDFView/PDFPageDots";
import SavePDFConfirmationModal from "../components/PDFView/SavePDFConfirmationModal";

import CustomAlert from "../components/CustomAlert";

export default function PDFViewerScreen({ navigation, route }) {
  const { doc } = route.params;
  const { starred, setStarred } = useContext(AppContext);
  const isStarred = !!(doc?.id && starred?.[doc.id]);

  // Prioritize signedUrl ONLY if document is completed
  console.log("📄 [PDFViewer] Opening doc:", {
    id: doc?.id,
    name: doc?.fileName,
    status: doc?.status,
    signedUrl: doc?.signedUrl,
    originalUrl: doc?.filePath
  });

  const pdfUrl =
    (doc?.status === "completed" && doc?.signedUrl && doc.signedUrl !== "null" && doc.signedUrl.startsWith("http"))
      ? doc.signedUrl
      : (doc?.filePath || doc?.url || doc?.uri || null);

  console.log("🔗 [PDFViewer] Selected URL to display:", pdfUrl);

  const [localPdf, setLocalPdf] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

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

  useEffect(() => {
    const downloadPdf = async () => {
      try {
        if (!pdfUrl) {
          setPdfError(true);
          return;
        }
        setCurrentPage(1);
        setTotalPages(1);

        // Create a unique local name dependent on the specific URL version
        // This ensures "Original" and "Signed" versions have different local paths
        // preventing the PDF Viewer from showing the cached old version.
        const urlHash = pdfUrl.split('/').pop().split('?')[0].substring(0, 10); // Simple unique part
        const safeName = (doc.fileName || "document.pdf").replace(".pdf", "");
        const uniqueLocalName = `${safeName}_${urlHash}.pdf`;

        const fileUri = FileSystem.documentDirectory + uniqueLocalName;

        const { uri } = await FileSystem.downloadAsync(pdfUrl, fileUri);
        console.log("📥 [PDFViewer] Downloaded to:", uri);
        setLocalPdf(uri);
        setPdfError(false);
      } catch (error) {
        console.error("PDF download error:", error);
        setPdfError(true);
      } finally {
        setIsLoading(false);
      }
    };

    downloadPdf();
  }, [pdfUrl]);

  //   Secure save with token header
  const savePdfWithSignatures = async (signatures) => {
    setIsSaving(true);

    try {
      const response = await completeDocument(doc.id, signatures);

      ToastAndroid.show("Document signed successfully!", ToastAndroid.SHORT);
      setShowSaveModal(false);

      // If backend returns signed PDF URL, auto-download it
      if (response?.signedUrl) {
        await downloadFinalPdf(response.signedUrl);
      }

      //   Force refresh by going back to Home (summary will re-fetch)
      navigation.reset({
        index: 0,
        routes: [{ name: "Tabs", params: { screen: "Home" } }],
      });
    } catch (error) {
      console.error(
        "Error saving signed PDF:",
        error?.response?.data || error.message
      );
      ToastAndroid.show("Failed to sign document", ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  const downloadFinalPdf = async (fileUrl) => {
    try {
      if (!fileUrl) {
        ToastAndroid.show("No file to download", ToastAndroid.SHORT);
        return;
      }
      const fileUri =
        FileSystem.documentDirectory + (doc.fileName || "signed.pdf");
      const { uri } = await FileSystem.downloadAsync(fileUrl, fileUri);

      ToastAndroid.show("PDF downloaded successfully!", ToastAndroid.SHORT);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      }
    } catch (error) {
      console.error("Error downloading PDF:", error);
      ToastAndroid.show("Failed to download PDF", ToastAndroid.LONG);
    }
  };

  //    Track document opens for recipients
  useEffect(() => {
    const trackDocumentOpen = async () => {
      // Only track for received/pending documents
      if (doc && (doc.status === "pending" || doc.status === "received") && doc.id) {
        try {
          await markDocumentOpened(doc.id);
          console.log("📊 Document open tracked");
        } catch (error) {
          console.error("Failed to track document open:", error);
          // Don't show error to user - tracking is optional
        }
      }
    };

    trackDocumentOpen();
  }, [doc?.id, doc?.status]);

  const toggleStar = () => {
    if (!doc?.id) {
      ToastAndroid.show("Missing document id", ToastAndroid.SHORT);
      return;
    }
    setStarred((prev) => {
      const updated = { ...prev, [doc.id]: !prev[doc.id] };
      ToastAndroid.show(
        updated[doc.id] ? "Added to Starred" : "Removed from Starred",
        ToastAndroid.SHORT
      );
      return updated;
    });
  };

  const dots = useMemo(() => {
    const items = [];
    for (let i = 1; i <= Math.max(totalPages, 1); i++) {
      const active = i === currentPage;
      items.push(
        <View
          key={i}
          className={`h-2 rounded-full ${active ? "bg-blue-600 w-6" : "bg-gray-300 w-2"}`}
        />
      );
    }
    return items;
  }, [currentPage, totalPages]);

  const safeCurrentPage = useMemo(
    () => Math.min(currentPage, totalPages || 1),
    [currentPage, totalPages]
  );

  const handleCompleteDocument = async (signatureData) => {
    try {
      const user = await getUserData();
      const token = user?.token;

      await axios.post(
        `${API_BASE_URL}/api/documents/save-signed`,
        {
          docId: doc.id,
          signatures: signatureData,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showCustomAlert("Success", "Document signed & completed", () => {
        navigation.goBack();
      });
    } catch (err) {
      showCustomAlert("Error", "Error completing document");
      console.log("Complete document error:", err);
    }
  };

  // Get theme from Context
  const { theme, darkMode } = useContext(AppContext);

  if (!pdfUrl) {
    return (
      <View
        className="flex-1 justify-center items-center"
        style={{ backgroundColor: theme.background }}
      >
        <MaterialIcons name="error-outline" size={64} color={theme.subtext} />
        <Text className="mt-4 text-lg" style={{ color: theme.text }}>
          No PDF available to preview
        </Text>
      </View>
    );
  }

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: theme.background }}
    >
      {/* Header (extracted) */}
      <PDFViewerHeader
        navigation={navigation}
        doc={doc}
        safeCurrentPage={safeCurrentPage}
        totalPages={totalPages}
        localPdf={localPdf}
        theme={theme} // Pass theme down if component accepts it
      />

      {/* Loading overlay (extracted) */}
      {isLoading && <LoadingOverlay theme={theme} />}

      {/* PDF Viewer area */}
      <View className="flex-1 mt-3 px-4">
        <View
          className="flex-1 rounded-2xl shadow-lg overflow-hidden relative"
          style={{ backgroundColor: darkMode ? theme.card : "#FFFFFF" }}
        >
          <View className="flex-1">
            {!pdfError && localPdf ? (
              <Pdf
                key={pdfUrl} // 🔧 FIXED: Use remote URL as key to force remount when version changes (Draft -> Signed)
                source={{ uri: localPdf }}
                trustAllCerts={false}
                horizontal
                enablePaging
                onLoadStart={() => setIsLoading(true)}
                onLoadComplete={(pages) => {
                  const total = pages || 1;
                  setTotalPages(total);
                  setCurrentPage((p) => (p > total ? total : Math.max(1, p)));
                }}
                onPageChanged={(page, numberOfPages) => {
                  if (numberOfPages && numberOfPages !== totalPages) {
                    setTotalPages(numberOfPages);
                  }
                  setCurrentPage((prev) => {
                    const total = numberOfPages || totalPages || 1;
                    return Math.min(page, total);
                  });
                }}
                onError={(error) => {
                  console.log("PDF load error:", error);
                  setPdfError(true);
                }}
                enableAnnotationRendering
                style={{ flex: 1, backgroundColor: "transparent" }}
              />
            ) : (
              !isLoading && (
                // Error UI (extracted)
                <PDFErrorRetry
                  onRetry={() => {
                    setPdfError(false);
                    setIsLoading(true);
                  }}
                  theme={theme}
                />
              )
            )}
          </View>

          {/* Star overlay (extracted) */}
          <StarToggleButton isStarred={isStarred} toggleStar={toggleStar} theme={theme} />
        </View>
      </View>

      {/* Page Indicator (extracted) */}
      <PDFPageDots
        dots={dots}
        safeCurrentPage={safeCurrentPage}
        totalPages={totalPages}
        theme={theme}
      />

      {/* Save Confirmation Modal (extracted) */}
      <SavePDFConfirmationModal
        visible={showSaveModal}
        setVisible={setShowSaveModal}
        isSaving={isSaving}
        savePdfWithSignatures={savePdfWithSignatures}
        theme={theme}
      />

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
    </View>
  );
}
