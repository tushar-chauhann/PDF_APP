import { useState, useMemo } from "react";
import { ToastAndroid, Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as Print from "expo-print";
import { captureRef } from "react-native-view-shot";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { Buffer } from "buffer";

export const usePDFManagement = (
    initialUri,
    doc,
    signatures,
    pdfSize,
    setHideSignatureControls,
    setSelectedSignatureId
) => {
    const [sourceUri, setSourceUri] = useState(initialUri);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isSaving, setIsSaving] = useState(false);
    const [isConverting, setIsConverting] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [isLoading, setIsLoading] = useState(false);

    const safeCurrentPage = useMemo(
        () => Math.min(currentPage, totalPages || 1),
        [currentPage, totalPages]
    );

    // Remove signatures from init, pass dynamically
    const generateSignedPDF = async (currentSignatures) => {
        try {
            console.log("📝 Generating REAL PDF...");

            const existingBase64 = await FileSystem.readAsStringAsync(sourceUri, {
                encoding: FileSystem.EncodingType.Base64,
            });

            if (!existingBase64 || existingBase64.length < 10) {
                throw new Error("Original PDF could not be read or is empty");
            }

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

            // Use passed signatures or fail safe
            const sigsToRender = currentSignatures || [];

            for (const sig of sigsToRender) {
                if (!sig || !sig.signature || !sig.page) continue;
                const pageIndex = Math.max(0, Math.min(sig.page - 1, pages.length - 1));
                const page = pages[pageIndex];
                if (!page) continue;

                const { width, height } = page.getSize();

                // Allow both base64 string AND format from monolithic StampModal (which might be uri)
                // If it's a URI (file://), we need to read it.
                let pngBase64 = "";
                if (sig.signature && sig.signature.startsWith("data:image")) {
                    pngBase64 = sig.signature.replace(/^data:image\/.*?;base64,/, "");
                } else if (sig.signature && sig.signature.startsWith("file://")) {
                    pngBase64 = await FileSystem.readAsStringAsync(sig.signature, { encoding: FileSystem.EncodingType.Base64 });
                } else {
                    // Fallback check if it's already base64 (no prefix)
                    pngBase64 = sig.signature;
                }

                if (!pngBase64) continue;

                let pngImage;
                try {
                    pngImage = await pdfDoc.embedPng(pngBase64);
                } catch (e) {
                    // Try byte array fallback if raw base64 string
                    const binary = atob(pngBase64);
                    const bytes = new Uint8Array(binary.length);
                    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                    pngImage = await pdfDoc.embedPng(bytes);
                }

                const BASE_BOX_W = 200;
                const BASE_BOX_H = 200;
                const userScale = sig.scale ?? 1;
                const boxScreenW = BASE_BOX_W * userScale;
                const boxScreenH = BASE_BOX_H * userScale;

                const viewW = pdfSize?.width || 1;
                const viewH = pdfSize?.height || 1;
                const boxScreenX = (sig.normX ?? 0) * viewW;
                const boxScreenY = (sig.normY ?? 0) * viewH;
                const screenCX = boxScreenX + boxScreenW / 2;
                const screenCY = boxScreenY + boxScreenH / 2;

                const pageW = width;
                const pageH = height;
                const viewRatio = viewW / viewH;
                const pageRatio = pageW / pageH;

                let renderW, renderH, offsetX, offsetY;

                if (viewRatio > pageRatio) {
                    renderH = viewH;
                    renderW = viewH * pageRatio;
                    offsetX = (viewW - renderW) / 2;
                    offsetY = 0;
                } else {
                    renderW = viewW;
                    renderH = viewW / pageRatio;
                    offsetX = 0;
                    offsetY = (viewH - renderH) / 2;
                }

                const relativeCX = screenCX - offsetX;
                const relativeCY = screenCY - offsetY;
                const pdfCX = (relativeCX / renderW) * pageW;
                const pdfScreenCY = (relativeCY / renderH) * pageH;
                const pdfCY = pageH - pdfScreenCY;

                const boxPdfW = (boxScreenW / renderW) * pageW;
                const boxPdfH = (boxScreenH / renderH) * pageH;

                const rawDims = pngImage.scale(1);
                const ratioW = boxPdfW / rawDims.width;
                const ratioH = boxPdfH / rawDims.height;
                const finalScale = Math.min(ratioW, ratioH);

                const drawWidth = rawDims.width * finalScale;
                const drawHeight = rawDims.height * finalScale;
                let drawX = pdfCX - drawWidth / 2;
                let drawY = pdfCY - drawHeight / 2;

                // 🛡️ CLAMPING FIX (Frontend):
                // Ensure the signature is never drawn off the page.
                if (drawX < 0) drawX = 0;
                if (drawX + drawWidth > pageW) drawX = pageW - drawWidth;

                if (drawY < 0) drawY = 0;
                if (drawY + drawHeight > pageH) drawY = pageH - drawHeight;

                page.drawImage(pngImage, {
                    x: drawX,
                    y: drawY,
                    width: drawWidth,
                    height: drawHeight,
                });
            }

            const outPdfBytes = await pdfDoc.save();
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

            const outPath = `${FileSystem.cacheDirectory}signed-final-${Date.now()}.pdf`;
            await FileSystem.writeAsStringAsync(outPath, outBase64, {
                encoding: FileSystem.EncodingType.Base64,
            });

            return outPath;
        } catch (e) {
            console.error("REAL PDF GENERATION FAILED:", e);
            throw e;
        }
    };

    const handleShare = async (currentSignatures, callback) => {
        setIsSaving(true);
        try {
            ToastAndroid.show("Preparing PDF...", ToastAndroid.SHORT);
            const pdfUri = await generateSignedPDF(currentSignatures);
            if (!pdfUri) throw new Error("Failed to generate PDF");
            await Sharing.shareAsync(pdfUri, {
                mimeType: "application/pdf",
                dialogTitle: "Share Signed Document",
                UTI: "com.adobe.pdf",
            });
            if (callback) await callback();
        } catch (e) {
            console.error("Share failed:", e);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePrint = async (currentSignatures, callback) => {
        setIsSaving(true);
        try {
            ToastAndroid.show("Preparing Print...", ToastAndroid.SHORT);
            const pdfUri = await generateSignedPDF(currentSignatures);
            if (!pdfUri) throw new Error("Failed to generate PDF");
            await Print.printAsync({ uri: pdfUri });
            if (callback) await callback();
        } catch (e) {
            console.error("Print failed:", e);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveToDevice = async (currentSignatures, filename, callback) => {
        setIsSaving(true);
        try {
            ToastAndroid.show("Saving...", ToastAndroid.SHORT);
            const pdfUri = await generateSignedPDF(currentSignatures);
            if (!pdfUri) throw new Error("Failed to generate PDF");

            const finalFilename = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;

            if (Platform.OS === "android") {
                const downloadsDir = `${FileSystem.documentDirectory}Downloads/`;
                const dirInfo = await FileSystem.getInfoAsync(downloadsDir);
                if (!dirInfo.exists) {
                    await FileSystem.makeDirectoryAsync(downloadsDir, { intermediates: true });
                }
                const permanentUri = `${downloadsDir}${finalFilename}`;
                await FileSystem.copyAsync({ from: pdfUri, to: permanentUri });

                await Sharing.shareAsync(permanentUri, {
                    mimeType: "application/pdf",
                    dialogTitle: "PDF Saved Successfully",
                    UTI: "com.adobe.pdf",
                });
            } else {
                await Sharing.shareAsync(pdfUri);
            }
            if (callback) await callback();
        } catch (e) {
            console.error("Save failed:", e);
        } finally {
            setIsSaving(false);
        }
    };

    const convertPDFToWord = async (viewShotRef, filename, callback) => {
        setIsConverting(true);
        try {
            ToastAndroid.show("Converting to Word...", ToastAndroid.SHORT);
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
          </w:p>`;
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
            if (callback) await callback();
        } catch (error) {
            console.error("Word conversion error:", error);
            ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.LONG);
        } finally {
            setHideSignatureControls(false);
            setIsConverting(false);
        }
    };

    const convertPDFToImages = async (viewShotRef, navigation, filename, totalSigs, callback) => {
        try {
            ToastAndroid.show("Converting to Images...", ToastAndroid.SHORT);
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
                signaturesApplied: totalSigs,
            });
            ToastAndroid.show("Images Ready", ToastAndroid.SHORT);
            if (callback) await callback();
        } catch (error) {
            console.error("Image conversion error:", error);
            ToastAndroid.show(`Failed: ${error.message}`, ToastAndroid.SHORT);
        } finally {
            setHideSignatureControls(false);
        }
    };

    return {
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
        generateSignedPDF,
        handleShare,
        handlePrint,
        handleSaveToDevice,
        convertPDFToWord,
        convertPDFToImages,
    };
};
