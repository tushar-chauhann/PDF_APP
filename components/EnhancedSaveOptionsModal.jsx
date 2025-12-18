import { useMemo, useEffect, useCallback, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ToastAndroid,
  Modal,
  Platform,
  TextInput,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Pdf from "react-native-pdf";
import SignatureModal from "../components/SignatureModal";
import DraggableSignature from "../components/DraggableSignature";
import ViewShot from "react-native-view-shot";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import StampModal from "../components/StampModal";
import JSZip from "jszip";
import { completeDocument } from "../utils/api";

// ⬇ NEW COMPONENT IMPORTS
import PDFEditorHeader from "../components/PDFEditorHeader";
import PDFPageDots from "./PDFView/PDFPageDots";
import PDFActionBar from "../components/PDFActionBar";
import SaveOptionsModal from "../components/modals/SaveOptionsModal";
import FilenameInputModal from "../components/modals/FilenameInputModal";
import EnhancedSaveOptionsModal from "../components/modals/EnhancedSaveOptionsModal";

export default function PDFEditScreen({ navigation, route }) {
  const { doc } = route.params || {};
  const initialUri = route?.params?.fileUrl || null;

  // refs
  const viewShotRef = useRef(null);
  const pdfRef = useRef(null);

  // Loading and paging
  const [sourceUri, setSourceUri] = useState(initialUri);
  const [isSaving, setIsSaving] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Measured PDF viewport
  const [pdfSize, setPdfSize] = useState({ width: 0, height: 0 });

  // Signature state
  const [showSignature, setShowSignature] = useState(false);
  const [signatures, setSignatures] = useState([]);
  const [selectedSignatureId, setSelectedSignatureId] = useState(null);
  const [hideSignatureControls, setHideSignatureControls] = useState(false);

  // Stamp state
  const [showStamp, setShowStamp] = useState(false);

  // Save options modal
  const [showSaveOptions, setShowSaveOptions] = useState(false);

  // Filename input modal
  const [showFilenameInput, setShowFilenameInput] = useState(false);
  const [filename, setFilename] = useState("");

  // Enhanced Save Options Modal
  const [showEnhancedSaveOptions, setShowEnhancedSaveOptions] = useState(false);

  // Sync uri + filename when loading
  useEffect(() => {
    const next = route?.params?.fileUrl || null;
    setSourceUri(next);

    setCurrentPage(1);
    setTotalPages(1);

    if (doc?.name) {
      setFilename(doc.name.replace(/\.[^/.]+$/, "") + "_signed");
    } else {
      const timestamp = new Date().toISOString().split("T")[0];
      setFilename(`signed_document_${timestamp}`);
    }
  }, [doc, route?.params?.localUri]);

  const safeCurrentPage = useMemo(
    () => Math.min(currentPage, totalPages || 1),
    [currentPage, totalPages]
  );

  // Prepare dots
  const dots = useMemo(() => {
    const items = [];
    const total = Math.max(totalPages, 1);
    for (let i = 1; i <= total; i++) {
      const active = i === safeCurrentPage;
      items.push(
        <View
          key={i}
          className={`h-2 rounded-full ${
            active ? "bg-blue-600 w-6" : "bg-gray-300 w-2"
          }`}
        />
      );
    }
    return items;
  }, [safeCurrentPage, totalPages]);

  const getInitialNormPos = useCallback(
    () => ({ normX: 0.3, normY: 0.25 }),
    []
  );

  const handleSaveSignature = (signature, color, width, backgroundImage) => {
    const { normX, normY } = getInitialNormPos();
    const newSig = {
      id: Date.now(),
      signature,
      color,
      width,
      backgroundImage: backgroundImage || null,
      scale: 1,
      rotate: 0,
      page: safeCurrentPage,
      normX,
      normY,
    };
    setSignatures((prev) => [...prev, newSig]);
    setSelectedSignatureId(newSig.id);
    ToastAndroid.show("Signature added ✅", ToastAndroid.SHORT);
  };

  const handleSaveStamp = (stampData) => {
    const { normX, normY } = getInitialNormPos();
    const newStamp = {
      id: Date.now(),
      signature: stampData,
      scale: 1,
      rotate: 0,
      page: safeCurrentPage,
      normX,
      normY,
    };
    setSignatures((prev) => [...prev, newStamp]);
    setSelectedSignatureId(newStamp.id);
    ToastAndroid.show("Stamp added!", ToastAndroid.SHORT);
  };

  const handleSignatureChange = useCallback(
    (updatedSig) => {
      setSignatures((prev) =>
        prev.map((sig) => {
          if (sig.id !== updatedSig.id) return sig;
          if (!pdfSize.width || !pdfSize.height)
            return { ...sig, ...updatedSig };

          const px = updatedSig.position?.x ?? 0;
          const py = updatedSig.position?.y ?? 0;
          const normX = Math.max(0, Math.min(1, px / pdfSize.width));
          const normY = Math.max(0, Math.min(1, py / pdfSize.height));
          return { ...sig, ...updatedSig, normX, normY };
        })
      );
    },
    [pdfSize.width, pdfSize.height]
  );

  const handleSignatureDelete = (id) => {
    setSignatures((prev) => prev.filter((s) => s.id !== id));
    if (selectedSignatureId === id) setSelectedSignatureId(null);
  };

  // ------- CREATE PDF, SHARE, PRINT, ETC -------
  const generateSignedPDF = async () => {
    try {
      setHideSignatureControls(true);
      setSelectedSignatureId(null);

      await new Promise((resolve) => setTimeout(resolve, 100));

      const pageImages = [];
      const originalPage = currentPage;

      for (let page = 1; page <= totalPages; page++) {
        if (page !== currentPage) {
          setCurrentPage(page);
          await new Promise((resolve) => setTimeout(resolve, 800));
        }

        if (viewShotRef.current) {
          const imageUri = await viewShotRef.current.capture();
          const base64Data = await FileSystem.readAsStringAsync(imageUri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          pageImages.push(base64Data);
        }
      }

      if (originalPage !== currentPage) {
        setCurrentPage(originalPage);
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      const pagesHtml = pageImages
        .map(
          (base64, index) =>
            `<div style="page-break-after: ${
              index < pageImages.length - 1 ? "always" : "auto"
            }; width: 100%; height: 100vh; display: flex; justify-content: center; align-items: center;">
              <img src="data:image/png;base64,${base64}" style="max-width: 100%; max-height: 100%; object-fit: contain;" />
            </div>`
        )
        .join("");

      const htmlContent = `<!DOCTYPE html>
        <html><body>${pagesHtml}</body></html>`;

      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        width: 612,
        height: 792,
        margins: { left: 0, top: 0, right: 0, bottom: 0 },
      });

      if (route.params?.onSigned) {
        await route.params.onSigned(signatures);
      }

      return uri;
    } catch (e) {
      console.error("[PDFEdit] PDF generation failed:", e);
      throw e;
    } finally {
      setHideSignatureControls(false);
    }
  };

  const submitSignedDocumentToBackend = async () => {
    try {
      const result = await completeDocument(doc.id, signatures);
      ToastAndroid.show("Document marked as Completed ✅", ToastAndroid.SHORT);

      navigation.reset({
        index: 0,
        routes: [{ name: "Tabs", params: { screen: "Home" } }],
      });
    } catch (err) {
      console.error("❌ SUBMIT FAILED:", err);
    }
  };

  const handleSaveToDevice = async (customFilename = null) => {
    setIsSaving(true);
    setShowSaveOptions(false);
    setShowFilenameInput(false);

    try {
      const pdfUri = await generateSignedPDF();
      if (!pdfUri) throw new Error("Failed to generate PDF");

      const finalFilename = customFilename || filename;
      const pdfFilename = finalFilename.endsWith(".pdf")
        ? finalFilename
        : `${finalFilename}.pdf`;

      if (Platform.OS === "android") {
        try {
          const downloadsDir = `${FileSystem.documentDirectory}Downloads/`;
          const dirInfo = await FileSystem.getInfoAsync(downloadsDir);
          if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(downloadsDir, {
              intermediates: true,
            });
          }

          const permanentUri = `${downloadsDir}${pdfFilename}`;
          await FileSystem.copyAsync({ from: pdfUri, to: permanentUri });

          ToastAndroid.show(`PDF saved as ${pdfFilename}`, ToastAndroid.LONG);
          await Sharing.shareAsync(permanentUri);
        } catch (saveError) {
          await Sharing.shareAsync(pdfUri);
        }
      } else {
        await Sharing.shareAsync(pdfUri);
      }
    } catch (e) {
      ToastAndroid.show(`Failed to save PDF: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    setIsSaving(true);
    setShowSaveOptions(false);

    try {
      const pdfUri = await generateSignedPDF();
      await Sharing.shareAsync(pdfUri);
    } catch (e) {
      ToastAndroid.show(`Failed to share PDF: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = async () => {
    setIsSaving(true);
    setShowSaveOptions(false);

    try {
      const pdfUri = await generateSignedPDF();
      await Print.printAsync({ uri: pdfUri });
    } catch (e) {
      ToastAndroid.show(`Failed to print PDF: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveWithFilename = () => {
    setShowSaveOptions(false);
    setShowFilenameInput(true);
  };

  // WORD / IMAGE / ZIP converters unchanged…

  return (
    <View className="flex-1 bg-white">
      <View className="pt-10" />

      {/* HEADER (EXTRACTED) */}
      <PDFEditorHeader
        safeCurrentPage={safeCurrentPage}
        totalPages={totalPages}
        isSaving={isSaving}
        isConverting={isConverting}
        onClose={() => navigation.goBack()}
        onSave={submitSignedDocumentToBackend}
      />

      {/* PAGE DOTS (EXTRACTED) */}
      <PDFPageDots safeCurrentPage={safeCurrentPage} totalPages={totalPages} dots={dots} />

      {/* PDF + SIGNATURE AREA */}
      <View className="flex-1 mt-3 px-4">
        <View className="flex-1 rounded-2xl bg-white shadow-lg overflow-hidden">
          <ViewShot
            ref={viewShotRef}
            options={{ format: "png", quality: 1.0 }}
            style={{ flex: 1 }}
          >
            <View
              className="flex-1"
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width !== pdfSize.width || height !== pdfSize.height) {
                  setPdfSize({ width, height });
                }
              }}
            >
              <Pdf
                ref={pdfRef}
                key={sourceUri || "no-src"}
                source={{ uri: sourceUri, cache: true }}
                horizontal
                enablePaging
                minScale={1}
                maxScale={1}
                scale={1}
                page={currentPage}
                onLoadStart={() => setIsLoading(true)}
                onLoadComplete={(pages) => {
                  setIsLoading(false);
                  const total = pages || 1;
                  setTotalPages(total);
                  setCurrentPage((p) => (p > total ? total : Math.max(1, p)));
                }}
                onPageChanged={(page, numberOfPages) => {
                  if (numberOfPages && numberOfPages !== totalPages)
                    setTotalPages(numberOfPages);
                  setCurrentPage(Math.min(page, numberOfPages));
                }}
                onError={() => {
                  setIsLoading(false);
                  if (sourceUri !== doc?.uri && doc?.uri) {
                    ToastAndroid.show("Reloading from server…", ToastAndroid.SHORT);
                    setSourceUri(doc.uri);
                  } else {
                    ToastAndroid.show("Failed to load PDF", ToastAndroid.SHORT);
                  }
                }}
                enableAnnotationRendering
                trustAllCerts={true}
                style={{ flex: 1, backgroundColor: "transparent" }}
              />

              {signatures
                .filter((s) => s.page === safeCurrentPage)
                .map((sig) => {
                  const px = Math.round((sig.normX ?? 0) * (pdfSize.width || 0));
                  const py = Math.round((sig.normY ?? 0) * (pdfSize.height || 0));
                  return (
                    <DraggableSignature
                      key={sig.id}
                      signature={{ ...sig, position: { x: px, y: py } }}
                      onChange={handleSignatureChange}
                      onDelete={handleSignatureDelete}
                      isSelected={selectedSignatureId === sig.id}
                      onSelect={setSelectedSignatureId}
                      hideControls={hideSignatureControls}
                      pdfBounds={pdfSize}
                    />
                  );
                })}
            </View>
          </ViewShot>
        </View>
      </View>

      {/* ACTION BAR (EXTRACTED) */}
      <PDFActionBar
        setShowSignature={setShowSignature}
        setShowStamp={setShowStamp}
        isSaving={isSaving}
        isConverting={isConverting}
      />

      {/* EXISTING MODALS */}
      <StampModal visible={showStamp} onClose={() => setShowStamp(false)} onSave={handleSaveStamp} />
      <SignatureModal visible={showSignature} onClose={() => setShowSignature(false)} onSave={handleSaveSignature} />

      {/* SAVE OPTIONS MODAL (EXTRACTED) */}
      <SaveOptionsModal
        visible={showSaveOptions}
        setVisible={setShowSaveOptions}
        handleShare={handleShare}
        handlePrint={handlePrint}
        handleSaveWithFilename={handleSaveWithFilename}
        convertPDFToWord={convertPDFToWord}
        convertPDFToImages={convertPDFToImages}
        isSaving={isSaving}
        isConverting={isConverting}
      />

      {/* FILENAME MODAL (EXTRACTED) */}
      <FilenameInputModal
        visible={showFilenameInput}
        setVisible={setShowFilenameInput}
        filename={filename}
        setFilename={setFilename}
        isSaving={isSaving}
        isConverting={isConverting}
        handleSaveToDevice={handleSaveToDevice}
      />

      {/* ENHANCED SAVE MODAL (EXTRACTED) */}
      <EnhancedSaveOptionsModal
        visible={showEnhancedSaveOptions}
        setVisible={setShowEnhancedSaveOptions}
        handleShare={handleShare}
        handlePrint={handlePrint}
        handleSaveWithFilename={handleSaveWithFilename}
        convertPDFToWord={convertPDFToWord}
        convertPDFToImages={convertPDFToImages}
        convertPDFToZip={convertPDFToZip}
        isSaving={isSaving}
        isConverting={isConverting}
      />
    </View>
  );
}
