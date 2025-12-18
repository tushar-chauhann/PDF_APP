import { useState } from "react";
import { ToastAndroid, Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import JSZip from "jszip";

export default function usePDFActions({
  viewShotRef,
  pdfRef,
  totalPages,
  currentPage,
  setCurrentPage,
  safeCurrentPage,
  signatures,
  filename,
  setFilename,
  hideSignatureControls,
  setHideSignatureControls,
  route,
  navigation,
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  // -------------------------------
  // GENERATE SIGNED PDF
  // -------------------------------
  const generateSignedPDF = async () => {
    try {
      setHideSignatureControls(true);
      await new Promise((resolve) => setTimeout(resolve, 100));

      const pageImages = [];
      const originalPage = currentPage;

      for (let page = 1; page <= totalPages; page++) {
        if (page !== currentPage && pdfRef.current) {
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
            `<div style="page-break-after: ${index < pageImages.length - 1 ? "always" : "auto"}; width: 100%; height: 100vh; display: flex; justify-content: center; align-items: center;">
              <img src="data:image/png;base64,${base64}" style="max-width: 100%; max-height: 100%; object-fit: contain;" />
            </div>`
        )
        .join("");

      const htmlContent = `
      <!DOCTYPE html>
      <html>
        <body>${pagesHtml}</body>
      </html>
      `;

      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        width: 612,
        height: 792,
        margins: { left: 0, top: 0, right: 0, bottom: 0 },
      });

      // Backend callback
      if (route?.params?.onSigned) {
        await route?.params?.onSigned(signatures);
      }

      return uri;
    } catch (e) {
      console.error("[PDF] PDF generation failed:", e);
      throw e;
    } finally {
      setHideSignatureControls(false);
    }
  };

  // -------------------------------
  // Save to device
  // -------------------------------
  const handleSaveToDevice = async (customFilename = null) => {
    setIsSaving(true);

    try {
      ToastAndroid.show("Generating PDF...", ToastAndroid.SHORT);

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

          await Sharing.shareAsync(permanentUri, {
            mimeType: "application/pdf",
            dialogTitle: "PDF Saved Successfully",
          });
        } catch (err) {
          console.error("Save error:", err);
          await Sharing.shareAsync(pdfUri, {
            mimeType: "application/pdf",
            dialogTitle: "Save PDF",
          });
        }
      } else {
        await Sharing.shareAsync(pdfUri, {
          mimeType: "application/pdf",
          dialogTitle: "Save PDF",
        });
      }
    } catch (e) {
      console.error("[PDF] Save to device failed:", e);
      ToastAndroid.show(`Failed: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------------
  // SHARE PDF
  // -------------------------------
  const handleShare = async () => {
    setIsSaving(true);

    try {
      ToastAndroid.show("Preparing PDF...", ToastAndroid.SHORT);
      const pdfUri = await generateSignedPDF();

      if (!pdfUri) throw new Error("Failed to generate PDF");

      await Sharing.shareAsync(pdfUri, {
        mimeType: "application/pdf",
        dialogTitle: "Share Signed Document",
      });
    } catch (e) {
      console.error("[PDF] Share failed:", e);
      ToastAndroid.show(`Failed: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------------
  // PRINT
  // -------------------------------
  const handlePrint = async () => {
    setIsSaving(true);

    try {
      ToastAndroid.show("Preparing PDF for printing...", ToastAndroid.SHORT);

      const pdfUri = await generateSignedPDF();
      if (!pdfUri) throw new Error("Failed to generate PDF");

      await Print.printAsync({ uri: pdfUri });
    } catch (e) {
      console.error("[PDF] Print failed:", e);
      ToastAndroid.show(`Failed: ${e.message}`, ToastAndroid.LONG);
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------------
  // PDF → Word
  // -------------------------------
  const convertPDFToWord = async () => {
    setIsConverting(true);

    try {
      ToastAndroid.show("Converting PDF to Word...", ToastAndroid.SHORT);

      setHideSignatureControls(true);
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
      const widthPx = 612,
        heightPx = 792;

      const pagesXml = pageImages
        .map((_, i) => {
          const w = Math.round(widthPx * EMU_PER_PX);
          const h = Math.round(heightPx * EMU_PER_PX);
          return `
            <w:p>
              <w:r>
                <w:drawing>
                  <wp:inline>
                    <wp:extent cx="${w}" cy="${h}"/>
                    <wp:docPr id="${i + 1}" name="page${i + 1}"/>
                    <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
                      <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                        <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                          <pic:blipFill>
                            <a:blip r:embed="rId${i + 1}"/>
                          </pic:blipFill>
                        </pic:pic>
                      </a:graphicData>
                    </a:graphic>
                  </wp:inline>
                </w:drawing>
              </w:r>
            </w:p>`;
        })
        .join("");

      const docXml = `
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006.main">
        <w:body>${pagesXml}</w:body>
      </w:document>`;

      const zip = new JSZip();
      const word = zip.folder("word");
      word.file("document.xml", docXml);

      pageImages.forEach((b64, i) => {
        word.folder("media").file(`page${i + 1}.png`, b64, { base64: true });
      });

      const docxUri = `${FileSystem.documentDirectory}${filename.replace(
        /\.pdf$/,
        ""
      )}_signed.docx`;

      const blob = await zip.generateAsync({ type: "base64" });
      await FileSystem.writeAsStringAsync(docxUri, blob, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(docxUri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      ToastAndroid.show("Word file ready!", ToastAndroid.LONG);
    } catch (error) {
      console.error("Word conversion error:", error);
      ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.LONG);
    } finally {
      setHideSignatureControls(false);
      setIsConverting(false);
    }
  };

  // -------------------------------
  // PDF → Images
  // -------------------------------
  const convertPDFToImages = async () => {
    try {
      ToastAndroid.show("Converting PDF to Images...", ToastAndroid.SHORT);

      setHideSignatureControls(true);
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

      ToastAndroid.show("Images ready!", ToastAndroid.SHORT);
    } catch (error) {
      console.error("Image conversion error:", error);
      ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.SHORT);
    } finally {
      setHideSignatureControls(false);
    }
  };

  // -------------------------------
  // PDF → ZIP
  // -------------------------------
  const convertPDFToZip = async () => {
    setIsConverting(true);

    try {
      ToastAndroid.show("Converting PDF to ZIP...", ToastAndroid.SHORT);

      setHideSignatureControls(true);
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
        zip.file(`page_${index + 1}.png`, image.base64, {
          base64: true,
        });
      });

      const readme = `Signed PDF Export
      Document: ${filename}
      Total Pages: ${totalPages}
      Signatures: ${signatures.length}
      Exported: ${new Date().toLocaleString()}`;

      zip.file("README.txt", readme);

      const zipBlob = await zip.generateAsync({ type: "base64" });
      const zipUri = `${FileSystem.documentDirectory}${filename.replace(
        /\.pdf$/,
        ""
      )}_signed.zip`;

      await FileSystem.writeAsStringAsync(zipUri, zipBlob, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(zipUri, {
        mimeType: "application/zip",
        dialogTitle: "Export ZIP",
      });

      ToastAndroid.show("ZIP ready!", ToastAndroid.LONG);
    } catch (error) {
      console.error("ZIP conversion error:", error);
      ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.LONG);
    } finally {
      setHideSignatureControls(false);
      setIsConverting(false);
    }
  };

  return {
    isSaving,
    isConverting,
    generateSignedPDF,
    handleSaveToDevice,
    handleShare,
    handlePrint,
    convertPDFToWord,
    convertPDFToImages,
    convertPDFToZip,
  };
}
