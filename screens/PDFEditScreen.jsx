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
import { PDFDocument, rgb } from "pdf-lib";
import * as MediaLibrary from "expo-media-library";
import { Buffer } from "buffer";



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

  // Keep URI in sync if route changes
  useEffect(() => {
    const next = route?.params?.fileUrl || null;
    setSourceUri(next);

    setCurrentPage(1);
    setTotalPages(1);

    // Set default filename based on document name or current date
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

  // Dots progress
  const dots = useMemo(() => {
    const items = [];
    const total = Math.max(totalPages, 1);
    for (let i = 1; i <= total; i++) {
      const active = i === safeCurrentPage;
      items.push(
        <View
          key={i}
          className={`h-2 rounded-full ${active ? "bg-blue-600 w-6" : "bg-gray-300 w-2"}`}
        />
      );
    }
    return items;
  }, [safeCurrentPage, totalPages]);

  // Initial normalized position for a new signature
  const getInitialNormPos = useCallback(
    () => ({ normX: 0.3, normY: 0.25 }),
    []
  );

  const handleSaveSignature = (signature, color, width, backgroundImage) => {
  console.log("📥 SIGNATURE RECEIVED IN PDF SCREEN:", signature);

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
      signature: stampData, // Use stampData directly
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

  // Update normalized coords when a signature moves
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

  

  const generateSignedPDF = async () => {
  try {
    console.log("📝 Generating REAL PDF using pdf-lib...");

    // 1) Read original PDF as base64
    const existingBase64 = await FileSystem.readAsStringAsync(sourceUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (!existingBase64 || existingBase64.length < 10) {
      throw new Error("Original PDF could not be read or is empty");
    }

    // Convert base64 -> Uint8Array
    let existingPdfBytes;
    try {
      existingPdfBytes = Buffer.from(existingBase64, "base64");
    } catch (err) {
      const binary = atob(existingBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      existingPdfBytes = bytes;
    }

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();

    // 2) Embed each signature properly
    for (const sig of signatures) {
      if (!sig || !sig.signature || !sig.page) continue;

      const pageIndex = Math.max(0, Math.min(sig.page - 1, pages.length - 1));
      const page = pages[pageIndex];
      if (!page) continue;

      const { width, height } = page.getSize();

      // Convert normalized coords → PDF coords
      const x = (sig.normX ?? 0) * width;
      const y = height - (sig.normY ?? 0) * height;

      // Clean base64 signature
      const pngBase64 = sig.signature.replace(/^data:image\/png;base64,/, "");
      if (!pngBase64) continue;

      // Embed PNG image
      let pngImage;
      try {
        pngImage = await pdfDoc.embedPng(pngBase64);
      } catch (e) {
        const binary = atob(pngBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        pngImage = await pdfDoc.embedPng(bytes);
      }

      // ----------- ⭐ SIGNATURE SIZE CONTROL (IMPORTANT) ------------
      const MAX_WIDTH = 180;  // Customize for perfect size
      const MAX_HEIGHT = 80;  // Customize for perfect size

      const rawDims = pngImage.scale(1);
      const widthRatio = MAX_WIDTH / rawDims.width;
      const heightRatio = MAX_HEIGHT / rawDims.height;

      // automatic smallest scale to fit limit
      const autoScale = Math.min(widthRatio, heightRatio);

      // user scale (from pinch zoom) bounded
      let userScale = sig.scale ?? 1;
      userScale = Math.max(0.2, Math.min(userScale, 1)); // clamp between 0.2–1

      const finalScale = autoScale * userScale;

      const pngDims = pngImage.scale(finalScale);
      // -------------------------------------------------------------

      // center signature on tap location
      const drawX = x - pngDims.width / 2;
      const drawY = y - pngDims.height / 2;

      page.drawImage(pngImage, {
        x: drawX,
        y: drawY,
        width: pngDims.width,
        height: pngDims.height,
      });
    }

    // 3) Save updated PDF
    const outPdfBytes = await pdfDoc.save();

    // 4) Convert Uint8Array → base64
    let outBase64;
    try {
      outBase64 = Buffer.from(outPdfBytes).toString("base64");
    } catch (err) {
      let binary = "";
      const chunk = 0x8000;
      for (let i = 0; i < outPdfBytes.length; i += chunk) {
        binary += String.fromCharCode.apply(
          null,
          outPdfBytes.subarray(i, i + chunk)
        );
      }
      outBase64 = btoa(binary);
    }

    // 5) Save file to cache directory
    const outPath = `${FileSystem.cacheDirectory}signed-final-${Date.now()}.pdf`;
    await FileSystem.writeAsStringAsync(outPath, outBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log("📄 PDF saved:", outPath, "| size:", outBase64.length);
    return outPath;
  } catch (e) {
    console.error("❌ REAL PDF GENERATION FAILED:", e?.message || e);
    throw e;
  }
};





  
  const submitSignedDocumentToBackend = async (finalSignatures) => {
  try {
    console.log("🚀 SUBMIT SIGNED CLICKED");
    console.log("DOC ID:", doc?.id);
    console.log("SIGNATURE COUNT:", signatures.length);

    const result =  await completeDocument(doc.id, finalSignatures, pdfUri);



    console.log("✅ BACKEND RESPONSE:", result);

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
  setShowEnhancedSaveOptions(false);
  setShowFilenameInput(false);

  try {
    ToastAndroid.show("Generating PDF...", ToastAndroid.SHORT);

    const pdfUri = await generateSignedPDF();
    if (!pdfUri) throw new Error("Failed to generate PDF");

    const finalFilename = customFilename || filename;
    const pdfFilename = finalFilename.endsWith(".pdf")
      ? finalFilename
      : `${finalFilename}.pdf`;

    if (Platform.OS === "android") {
      const downloadsDir = `${FileSystem.documentDirectory}Downloads/`;
      const dirInfo = await FileSystem.getInfoAsync(downloadsDir);

      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(downloadsDir, { intermediates: true });
      }

      const permanentUri = `${downloadsDir}${pdfFilename}`;
      await FileSystem.copyAsync({ from: pdfUri, to: permanentUri });

      await Sharing.shareAsync(permanentUri, {
        mimeType: "application/pdf",
        dialogTitle: "PDF Saved Successfully",
        UTI: "com.adobe.pdf",
      });

    } else {
      await Sharing.shareAsync(pdfUri);
    }

    // 🔥 Auto mark document as completed
    await completeAndRedirect(signatures);



  } catch (e) {
    console.error("[PDFEdit] Save failed:", e);
  } finally {
    setIsSaving(false);
  }
};


  const handleShare = async () => {
  setIsSaving(true);
  setShowEnhancedSaveOptions(false);

  try {
    ToastAndroid.show("Preparing PDF for sharing...", ToastAndroid.SHORT);

    const pdfUri = await generateSignedPDF();
    if (!pdfUri) throw new Error("Failed to generate PDF");

    await Sharing.shareAsync(pdfUri, {
      mimeType: "application/pdf",
      dialogTitle: "Share Signed Document",
      UTI: "com.adobe.pdf",
    });

    // 🔥 Auto mark document as completed
    await completeAndRedirect(signatures);



  } catch (e) {
    console.error("[PDFEdit] Share failed:", e);
  } finally {
    setIsSaving(false);
  }
};



// FINAL SUBMIT FLOW (restore old behaviour)
const handleFinalSubmit = async () => {
  console.log("🟡 [FINAL SUBMIT] handleFinalSubmit() called");

  try {
    setIsSaving(true);

    console.log("🟡 [FINAL SUBMIT] Checking completeDocument import:", completeDocument);
    console.log("🟡 [FINAL SUBMIT] DOC ID:", doc?.id);
    console.log("🟡 [FINAL SUBMIT] Signatures Count:", signatures.length);

    // 1️⃣ Generate PDF
    console.log("🟡 [FINAL SUBMIT] Generating PDF...");
    const pdfUri = await generateSignedPDF();
    console.log("🟢 [FINAL SUBMIT] PDF Generated:", pdfUri);

    // 2️⃣ Call backend
    console.log("🟡 [FINAL SUBMIT] Calling submitSignedDocumentToBackend()");
    await completeAndRedirect(signatures);



  } catch (e) {
    console.log("❌❌❌ [FINAL SUBMIT ERROR] -------------------------");
    console.log("❌ ERROR NAME:", e?.name);
    console.log("❌ ERROR MESSAGE:", e?.message);
    console.log("❌ ERROR STACK:", e?.stack);
    console.log("❌ ERROR FULL OBJECT:", JSON.stringify(e, null, 2));
    console.log("❌ completeDocument inside error:", completeDocument);
    console.log("❌ submitSignedDocumentToBackend exists:", !!submitSignedDocumentToBackend);
    console.log("❌--------------------------------------------");
  } finally {
    setIsSaving(false);
  }
};




  const handlePrint = async () => {
  setIsSaving(true);
  setShowEnhancedSaveOptions(false);

  try {
    ToastAndroid.show("Preparing PDF for printing...", ToastAndroid.SHORT);

    const pdfUri = await generateSignedPDF();
    if (!pdfUri) throw new Error("Failed to generate PDF");

    await Print.printAsync({ uri: pdfUri });

    // 🔥 Auto mark document as completed
    await completeAndRedirect(signatures);



  } catch (e) {
    console.error("[PDFEdit] Print failed:", e);
  } finally {
    setIsSaving(false);
  }
};


  const handleSaveWithFilename = () => {
    setShowSaveOptions(false);
    setShowFilenameInput(true);
  };

  const convertPDFToWord = async () => {
  setIsConverting(true);
  setShowEnhancedSaveOptions(false);

  try {
    ToastAndroid.show("Converting PDF to Word...", ToastAndroid.SHORT);

    setHideSignatureControls(true);
    setSelectedSignatureId(null);
    await new Promise((r) => setTimeout(r, 100));

    const pageImages = [];
    const originalPage = currentPage;

    for (let page = 1; page <= totalPages; page++) {
      if (page !== currentPage) {
        setCurrentPage(page);
        await new Promise((r) => setTimeout(r, 800));
      }
      const imageUri = await captureRef(viewShotRef, {
        format: "png",
        quality: 1.0,
      });
      const base64Data = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      pageImages.push(base64Data);
    }

    if (originalPage !== currentPage) setCurrentPage(originalPage);

    const EMU_PER_PX = 9525;
    const widthPx = 612, heightPx = 792;

    const pagesXml = pageImages
      .map((_, i) => {
        const w = Math.round(widthPx * EMU_PER_PX);
        const h = Math.round(heightPx * EMU_PER_PX);
        return `
          <w:p>
            <w:r>
              <w:drawing>
                <wp:inline distT="0" distB="0" distL="0" distR="0">
                  <wp:extent cx="${w}" cy="${h}"/>
                  <wp:docPr id="${i + 1}" name="page${i + 1}"/>
                  <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
                    <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                      <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                        <pic:nvPicPr>
                          <pic:cNvPr id="0" name="page${i + 1}.png"/>
                          <pic:cNvPicPr/>
                        </pic:nvPicPr>
                        <pic:blipFill>
                          <a:blip r:embed="rId${i + 1}"/>
                          <a:stretch><a:fillRect/></a:stretch>
                        </pic:blipFill>
                        <pic:spPr>
                          <a:xfrm>
                            <a:off x="0" y="0"/>
                            <a:ext cx="${w}" cy="${h}"/>
                          </a:xfrm>
                          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                        </pic:spPr>
                      </pic:pic>
                    </a:graphicData>
                  </a:graphic>
                </wp:inline>
              </w:drawing>
            </w:r>
          </w:p>
        `;
      })
      .join("\n");

    const docXml = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
  <w:body>
    <w:p><w:r><w:t>Signed PDF Document (${filename})</w:t></w:r></w:p>
    ${pagesXml}
    <w:sectPr/>
  </w:body>
</w:document>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const relsRoot = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const zip = new JSZip();
    zip.file("[Content_Types].xml", contentTypes);
    zip.folder("_rels").file(".rels", relsRoot);

    const word = zip.folder("word");
    word.file("document.xml", docXml);

    const rels = [];
    pageImages.forEach((b64, i) => {
      word.folder("media").file(`page${i + 1}.png`, b64, { base64: true });
      rels.push(
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page${i + 1}.png"/>`
      );
    });

    word.folder("_rels").file(
      "document.xml.rels",
      `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${rels.join("\n")}
</Relationships>`
    );

    const blob = await zip.generateAsync({ type: "base64" });
    const docxUri = `${FileSystem.documentDirectory}${filename.replace(/\.pdf$/, "")}_signed.docx`;

    await FileSystem.writeAsStringAsync(docxUri, blob, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await Sharing.shareAsync(docxUri, {
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      dialogTitle: "Save Word Document",
      UTI: "org.openxmlformats.wordprocessingml.document",
    });

    ToastAndroid.show("Saved as Word", ToastAndroid.SHORT);

    // ⭐⭐ FIX – Redirect after saving to Word ⭐⭐
    await completeAndRedirect(signatures);
    return;

  } catch (error) {
    console.error("Word conversion error:", error);
    ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.LONG);
  } finally {
    setHideSignatureControls(false);
    setIsConverting(false);
  }
};


  const convertPDFToImages = async () => {
  setShowEnhancedSaveOptions(false);

  try {
    ToastAndroid.show("Converting PDF to Images...", ToastAndroid.SHORT);

    setHideSignatureControls(true);
    setSelectedSignatureId(null);
    await new Promise((r) => setTimeout(r, 100));

    const pageImages = [];
    const originalPage = currentPage;

    for (let page = 1; page <= totalPages; page++) {
      if (page !== currentPage) {
        setCurrentPage(page);
        await new Promise((r) => setTimeout(r, 800));
      }

      const imageUri = await captureRef(viewShotRef, {
        format: "png",
        quality: 1.0,
      });

      pageImages.push(imageUri);
    }

    if (originalPage !== currentPage) setCurrentPage(originalPage);

    navigation.navigate("ImageExport", {
      pdfPages: pageImages,
      selectedPages: [],
      totalPages,
      filename,
      signaturesApplied: signatures.length,
    });

    ToastAndroid.show("Images Ready", ToastAndroid.SHORT);

    // ⭐⭐ FIX – Redirect after saving ⭐⭐
    await completeAndRedirect(signatures);
    return;

  } catch (error) {
    console.error("Image conversion error:", error);
    ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.SHORT);
  } finally {
    setHideSignatureControls(false);
  }
};




  const completeAndRedirect = async (finalSignatures) => {
  try {
    console.log("🔥 Completing document...");

    // 1️⃣ Generate signed PDF
    const pdfUri = await generateSignedPDF();
    console.log("📄 Final Signed PDF URI:", pdfUri);

    // 2️⃣ Send to backend with signed PDF URI
    const result = await completeDocument(doc.id, finalSignatures, pdfUri);

    console.log("🔥 Backend complete response:", result);

    ToastAndroid.show("Document marked as Completed ✅", ToastAndroid.SHORT);

    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: "Tabs", params: { screen: "Home" } }],
      });
    }, 600);

  } catch (err) {
    console.error("❌ COMPLETE REDIRECT FAILED:", err);
  }
};





  const convertPDFToZip = async () => {
  setIsConverting(true);
  setShowEnhancedSaveOptions(false);

  try {
    ToastAndroid.show("Converting PDF to ZIP...", ToastAndroid.SHORT);

    setHideSignatureControls(true);
    setSelectedSignatureId(null);
    await new Promise((r) => setTimeout(r, 100));

    const pageImages = [];
    const originalPage = currentPage;

    for (let page = 1; page <= totalPages; page++) {
      if (page !== currentPage) {
        setCurrentPage(page);
        await new Promise((r) => setTimeout(r, 800));
      }

      const imageUri = await captureRef(viewShotRef, {
        format: "png",
        quality: 1.0,
      });

      const base64Data = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      pageImages.push({
        uri: imageUri,
        base64: base64Data,
        pageNumber: page,
      });
    }

    if (originalPage !== currentPage) setCurrentPage(originalPage);

    const zip = new JSZip();

    pageImages.forEach((image, index) => {
      zip.file(`page_${index + 1}.png`, image.base64, { base64: true });
    });

    const readmeContent = `Signed PDF Export
Document: ${filename}
Total Pages: ${totalPages}
Signatures: ${signatures.length}
Exported: ${new Date().toLocaleString()}`;

    zip.file("README.txt", readmeContent);

    const zipBlob = await zip.generateAsync({ type: "base64" });
    const zipUri = `${FileSystem.documentDirectory}${filename.replace(/\.pdf$/, "")}_signed.zip`;

    await FileSystem.writeAsStringAsync(zipUri, zipBlob, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await Sharing.shareAsync(zipUri, {
      mimeType: "application/zip",
      dialogTitle: "Save ZIP Archive",
      UTI: "public.zip-archive",
    });

    ToastAndroid.show("ZIP Ready", ToastAndroid.SHORT);

    // ⭐⭐ FIX – Redirect after saving ZIP ⭐⭐
    await completeAndRedirect(signatures);
    return;

  } catch (error) {
    console.error("ZIP conversion error:", error);
    ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.LONG);
  } finally {
    setHideSignatureControls(false);
    setIsConverting(false);
  }
};


  return (
    <View className="flex-1 bg-white">
      <View className="pt-10" />

      {/* Header */}
      <View className="flex-row items-center justify-between px-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityLabel="Close editor"
          className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
        >
          <MaterialIcons name="close" size={22} color="#fff" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-lg font-bold text-gray-900">PDF Editor</Text>
          <Text className="text-gray-500">
            Page {safeCurrentPage} of {totalPages}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowEnhancedSaveOptions(true)}
          disabled={isSaving || isConverting}
          accessibilityLabel="Save changes"
          className="w-10 h-10 rounded-full bg-green-500 items-center justify-center"
        >
          {isSaving || isConverting ? (
            <ActivityIndicator color="#fff" /> 
          ) : (
            <MaterialIcons name="check" size={22} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Dots */}
      <View className="px-6 mt-4">
        <View className="flex-row items-center justify-center gap-2">
          {dots}
        </View>
        <Text className="text-center text-gray-500 mt-2">
          {safeCurrentPage} of {totalPages}
        </Text>
      </View>

      {/* PDF + Signatures */}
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
                    ToastAndroid.show(
                      "Reloading from server…",
                      ToastAndroid.SHORT
                    );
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
                  const px = Math.round(
                    (sig.normX ?? 0) * (pdfSize.width || 0)
                  );
                  const py = Math.round(
                    (sig.normY ?? 0) * (pdfSize.height || 0)
                  );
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

      {/* Bottom actions */}
      <View className="px-4 pb-6 pt-3">
        <View className="flex-row bg-gray-100 rounded-2xl p-3 justify-evenly">
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => setShowSignature(true)}
            disabled={isSaving || isConverting}
          >
            <View className="w-12 h-12 rounded-full bg-white items-center justify-center mb-1 shadow">
              <MaterialIcons name="edit" size={22} color="#6b21a8" />
            </View>
            <Text className="text-gray-800 font-medium">Signature</Text>
          </TouchableOpacity>

          <View className="w-px bg-gray-200 mx-2" />

          {/* Stamp button */}
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => setShowStamp(true)}
            disabled={isSaving || isConverting}
          >
            <View className="w-12 h-12 rounded-full bg-white items-center justify-center mb-1 shadow">
              <MaterialIcons name="image" size={22} color="#2563eb" />
            </View>
            <Text className="text-gray-800 font-medium">Stamp</Text>
          </TouchableOpacity>
        </View>
      </View>

      <StampModal
        visible={showStamp}
        onClose={() => setShowStamp(false)}
        onSave={handleSaveStamp}
      />

      <SignatureModal
        visible={showSignature}
        onClose={() => setShowSignature(false)}
        onSave={handleSaveSignature}
      />

      {/* Save Options Modal */}
      <Modal
        visible={showSaveOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSaveOptions(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden">
            <View className="p-6">
              <Text className="text-xl font-bold text-center text-gray-900 mb-2">
                Save Document
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                Choose how you want to save your signed document
              </Text>

              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handleShare}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="share" size={22} color="#2563eb" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">Share</Text>
                  <Text className="text-gray-500 text-sm">Send via apps</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handlePrint}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                  <MaterialIcons name="print" size={22} color="#059669" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">Print</Text>
                  <Text className="text-gray-500 text-sm">Print document</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handleSaveWithFilename}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center mr-3">
                  <MaterialIcons name="save" size={22} color="#7c3aed" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Device
                  </Text>
                  <Text className="text-gray-500 text-sm">Save as PDF</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={convertPDFToWord}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="description" size={22} color="#1d4ed8" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Word
                  </Text>
                  <Text className="text-gray-500 text-sm">Convert to DOCX</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center py-4"
                onPress={convertPDFToImages}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-orange-100 items-center justify-center mr-3">
                  <MaterialIcons name="image" size={22} color="#ea580c" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Image
                  </Text>
                  <Text className="text-gray-500 text-sm">
                    Convert to images
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            <View className="border-t border-gray-200">
              <TouchableOpacity
                className="py-4"
                onPress={() => setShowSaveOptions(false)}
                disabled={isSaving || isConverting}
              >
                <Text className="text-center text-gray-500 font-medium">
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Filename Input Modal */}
      <Modal
        visible={showFilenameInput}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFilenameInput(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden p-6">
            <Text className="text-xl font-bold text-center text-gray-900 mb-2">
              Save PDF As
            </Text>
            <Text className="text-gray-500 text-center mb-4">
              Enter a filename for your document
            </Text>

            <TextInput
              className="border border-gray-300 rounded-lg p-3 mb-4 text-black"
              value={filename}
              onChangeText={(text) => {
                // Remove emojis and special characters
                const cleanText = text.replace(/[^\w\s.-]/g, "");
                setFilename(cleanText);
              }}
              placeholder="Enter filename"
              autoFocus={true}
            />

            <View className="flex-row justify-between">
              <TouchableOpacity
                className="py-3 px-6 rounded-lg bg-gray-200"
                onPress={() => setShowFilenameInput(false)}
                disabled={isSaving || isConverting}
              >
                <Text className="text-gray-800 font-medium">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="py-3 px-6 rounded-lg bg-purple-600"
                onPress={() => handleSaveToDevice(filename)}
                disabled={isSaving || isConverting || !filename.trim()}
              >
                <Text className="text-white font-medium">Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Enhanced Save Options Modal */}
      <Modal
        visible={showEnhancedSaveOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEnhancedSaveOptions(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl w-full max-w-sm overflow-hidden">
            <View className="p-6">
              <Text className="text-xl font-bold text-center text-gray-900 mb-2">
                Save Document
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                Choose how you want to save your signed document
              </Text>

              {/* Share Option */}
              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handleShare}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="share" size={22} color="#2563eb" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">Share</Text>
                  <Text className="text-gray-500 text-sm">Send via apps</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              {/* Print Option */}
              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handlePrint}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-green-100 items-center justify-center mr-3">
                  <MaterialIcons name="print" size={22} color="#059669" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">Print</Text>
                  <Text className="text-gray-500 text-sm">Print document</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              {/* Save to Device Option */}
              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={handleSaveWithFilename}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-purple-100 items-center justify-center mr-3">
                  <MaterialIcons name="save" size={22} color="#7c3aed" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Device
                  </Text>
                  <Text className="text-gray-500 text-sm">Save as PDF</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              {/* Save to Word Option */}
              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={convertPDFToWord}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <MaterialIcons name="description" size={22} color="#1d4ed8" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Word
                  </Text>
                  <Text className="text-gray-500 text-sm">Convert to DOCX</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              {/* Save to Image Option */}
              <TouchableOpacity
                className="flex-row items-center py-4 border-b border-gray-100"
                onPress={convertPDFToImages}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-orange-100 items-center justify-center mr-3">
                  <MaterialIcons name="image" size={22} color="#ea580c" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">
                    Save to Image
                  </Text>
                  <Text className="text-gray-500 text-sm">
                    Convert to images
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>

              {/* Save to ZIP Option*/}
              <TouchableOpacity
                className="flex-row items-center py-4"
                onPress={convertPDFToZip}
                disabled={isSaving || isConverting}
              >
                <View className="w-10 h-10 rounded-full bg-yellow-100 items-center justify-center mr-3">
                  <MaterialIcons name="archive" size={22} color="#ca8a04" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-medium">Save to ZIP</Text>
                  <Text className="text-gray-500 text-sm">
                    Compress all pages
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            <View className="border-t border-gray-200">
              <TouchableOpacity
                className="py-4"
                onPress={() => setShowEnhancedSaveOptions(false)}
                disabled={isSaving || isConverting}
              >
                <Text className="text-center text-gray-500 font-medium">
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
