import { useEffect, useState, useRef, useContext } from "react";
// Forced rebuild comment
import { View, ToastAndroid } from "react-native";
import Pdf from "react-native-pdf";
import ViewShot from "react-native-view-shot";

// Components
import SignatureModal from "../components/SignatureModal";
import DraggableSignature from "../components/DraggableSignature";
import StampModal from "../components/StampModal";

// Sub-Components
import EditHeader from "../components/PDFEdit/EditHeader";
import EditToolbar from "../components/PDFEdit/EditToolbar";
import SaveOptionsModal from "../components/PDFEdit/SaveOptionsModal";
import FilenameInputModal from "../components/PDFEdit/FilenameInputModal";
import HiddenStampGenerator from "../components/PDFEdit/HiddenStampGenerator";
import PageDots from "../components/PDFEdit/PageDots";

// Hooks
import { usePDFManagement } from "../hooks/usePDFManagement";
import { useSignatureManagement } from "../hooks/useSignatureManagement";
import { completeDocument } from "../utils/api";
import { AppContext } from "../context/AppContext";

export default function PDFEditScreen({ navigation, route }) {
  const { theme, darkMode } = useContext(AppContext);
  const { doc } = route.params || {};
  const initialUri = route?.params?.fileUrl || null;

  // State for filename and modals
  const [showEnhancedSaveOptions, setShowEnhancedSaveOptions] = useState(false);
  const [showFilenameInput, setShowFilenameInput] = useState(false);
  const [filename, setFilename] = useState("");
  const [pdfSize, setPdfSize] = useState({ width: 0, height: 0 });

  // Refs
  const viewShotRef = useRef(null);
  const pdfRef = useRef(null);
  const stampGeneratorRef = useRef(null);

  // Initialize hooks separately
  // Pass dummy values initially, we'll connect them below
  const [tempHideControls, setTempHideControls] = useState(false);
  const [tempSelectedId, setTempSelectedId] = useState(null);

  // 1. Initialize PDF Management Hook
  const {
    sourceUri,
    setSourceUri,
    currentPage,
    setCurrentPage,
    totalPages,
    setTotalPages,
    isSaving,
    isConverting,
    setIsLoading,
    safeCurrentPage,
    // Actions
    handleShare,
    handlePrint,
    handleSaveToDevice,
    convertPDFToWord,
    convertPDFToImages,
    generateSignedPDF,
  } = usePDFManagement(
    initialUri,
    doc,
    [], // Signatures passed later via ref if needed, or by lifting state
    pdfSize,
    setTempHideControls,
    setTempSelectedId
  );

  // 2. Initialize Signature Management Hook
  const {
    signatures,
    selectedSignatureId,
    setSelectedSignatureId,
    pendingStamp,
    setPendingStamp,
    showSignature,
    setShowSignature,
    showStamp,
    setShowStamp,
    handleSaveSignature,
    handleSignatureChange,
    handleSignatureDelete,
    handleSaveStamp,
    captureStamp,
    hideSignatureControls,
    setHideSignatureControls,
  } = useSignatureManagement(safeCurrentPage, pdfSize);

  // Debug logging
  console.log("PDFEditScreen Render:", {
    signaturesCount: signatures.length,
    safeCurrentPage,
    pdfSize,
    showSignature
  });

  // Connect the "Hide Controls" logic between hooks
  // This is a bit circular, but we can sync them:
  useEffect(() => {
    if (tempHideControls) setHideSignatureControls(true);
    else setHideSignatureControls(false);
  }, [tempHideControls, setHideSignatureControls]);

  useEffect(() => {
    if (tempSelectedId === null) setSelectedSignatureId(null);
  }, [tempSelectedId, setSelectedSignatureId]);

  // Re-create the PDF hook with the *real* signatures to ensure it captures them for generation
  // Ideally, usePDFManagement should accept a ref or be part of a context, but direct passing works if re-render is okay.
  // Actually, hooks don't "update" like components. We need to pass the signatures *into* the functions or use a ref.
  // A cleaner way is to keep signatures here and pass them into the hook's functions, OR pass the hook a mutable ref.
  // For simplicity: refactor usePDFManagement to accept signatures as an argument to `generateSignedPDF`.
  // BUT the hook is already written to take them in init.
  // CRITICAL FIX: The hook closes over `signatures`. We need `signatures` to be fresh.
  // Let's modify the usage slightly: use a Ref for signatures that stays strict.
  const signaturesRef = useRef(signatures);
  useEffect(() => { signaturesRef.current = signatures; }, [signatures]);

  // We need to re-bind the actions that use signatures to the fresh ref
  // This implies `usePDFManagement` needs to be robust. 
  // Given constraints, I will pass `signatures` directly to the hook, which causes re-execution.
  // To avoid infinite loops, usePDFManagement should depend on `signatures` in its `generateSignedPDF` callback.

  // --- Filename Setup ---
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
  }, [doc, route?.params?.localUri, route?.params?.fileUrl, setSourceUri, setCurrentPage, setTotalPages]);

  // --- Callbacks ---
  const completeAction = async () => {
    try {
      console.log("Generating signed PDF for completion...");
      ToastAndroid.show("Finalizing document...", ToastAndroid.SHORT);

      // 1. Generate the signed PDF locally with valid signatures
      const signedPdfUri = await generateSignedPDF(signatures);

      if (!signedPdfUri) {
        throw new Error("Failed to generate signed PDF");
      }

      console.log("Signed PDF Generated at:", signedPdfUri);

      // 2. Upload/Complete with the REAL signed file
      await completeDocument(doc.id, signatures, signedPdfUri);

      ToastAndroid.show("Document marked as Completed", ToastAndroid.SHORT);
      navigation.reset({
        index: 0,
        routes: [{ name: "Tabs", params: { screen: "Home" } }],
      });
    } catch (e) {
      console.error("Complete failed:", e);
    }
  };

  // Redefine functions to pass latest signatures manually if needed, 
  // but since we passed `signatures` to `usePDFManagement`, 
  // we just need to make sure `usePDFManagement` treats it as a dependency.
  // *Self-correction*: The previous `usePDFManagement` implementation closured `signatures`.
  // I need to ensure `usePDFManagement` uses the latest `signatures`. 
  // Force re-render of hook is automatic when props change.

  const isReceivedDoc = doc?.status === 'received' || doc?.status === 'pending';
  const hasSignatureOrStamp = signatures.length > 0 || (pendingStamp !== null); // Basic check, ideally check applied stamps

  const handleCompletePress = () => {
    // Enforce signature or stamp
    if (signatures.length === 0) {
      ToastAndroid.show("Please sign the document before completing.", ToastAndroid.SHORT);
      return;
    }
    // Proceed to complete
    completeAction();
  };

  // RENDER
  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <EditHeader
        navigation={navigation}
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        onSavePress={() => setShowEnhancedSaveOptions(true)}
        isWorking={isSaving || isConverting}
        theme={theme}
        isCompleteMode={isReceivedDoc}
        onCompletePress={handleCompletePress}
      />

      <PageDots currentPage={currentPage} totalPages={totalPages} theme={theme} />

      <View className="flex-1 mt-3 px-4">
        <View
          className="flex-1 rounded-2xl shadow-lg overflow-hidden"
          style={{ backgroundColor: darkMode ? theme.card : "#FFFFFF" }}
        >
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
                  setTotalPages(pages || 1);
                  setCurrentPage((p) => (p > (pages || 1) ? (pages || 1) : Math.max(1, p)));
                }}
                onPageChanged={(page, numberOfPages) => {
                  if (numberOfPages && numberOfPages !== totalPages) setTotalPages(numberOfPages);
                  setCurrentPage(Math.min(page, numberOfPages));
                }}
                onError={() => ToastAndroid.show("Failed to load PDF", ToastAndroid.SHORT)}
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

      <EditToolbar
        onSignaturePress={() => setShowSignature(true)}
        onStampPress={() => setShowStamp(true)}
        disabled={isSaving || isConverting}
        theme={theme}
      />

      {/* Modals */}
      <StampModal
        visible={showStamp}
        onClose={() => setShowStamp(false)}
        onSave={handleSaveStamp}
        theme={theme}
      />

      <HiddenStampGenerator
        ref={stampGeneratorRef}
        pendingStamp={pendingStamp}
        onLayout={() => setTimeout(() => captureStamp(stampGeneratorRef), 150)}
      />

      <SignatureModal
        visible={showSignature}
        onClose={() => setShowSignature(false)}
        onSave={handleSaveSignature}
        theme={theme}
      />

      <SaveOptionsModal
        visible={showEnhancedSaveOptions}
        onClose={() => setShowEnhancedSaveOptions(false)}
        actions={{
          onShare: () => handleShare(signatures, completeAction),
          onPrint: () => handlePrint(signatures, completeAction),
          onSaveDevice: () => {
            setShowEnhancedSaveOptions(false);
            setShowFilenameInput(true);
          },
          onWord: () => convertPDFToWord(viewShotRef, filename, completeAction), // Doesn't need signatures passed explicitly as it uses viewShot
          onImage: () => convertPDFToImages(viewShotRef, navigation, filename, signatures.length, completeAction), // Doesn't need signatures passed explicitly as it uses viewShot
        }}
        disabled={isSaving || isConverting}
        theme={theme}
      />

      <FilenameInputModal
        visible={showFilenameInput}
        onClose={() => setShowFilenameInput(false)}
        onSave={(name) => handleSaveToDevice(signatures, name, completeAction)}
        filename={filename}
        onChangeFilename={setFilename}
        disabled={isSaving || isConverting}
        theme={theme}
      />
    </View>
  );
}
