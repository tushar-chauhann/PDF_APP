// hooks/useImageExportActions.js
import { ToastAndroid } from "react-native";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import JSZip from "jszip";
import { useState } from "react";

export default function useImageExportActions(
  exportType,
  generatedImages,
  longImage,
  filename,
  signaturesApplied,
  createSingleLongImage
) {
  const [isProcessing, setIsProcessing] = useState(false);

  const zipFiles = async (fileUris, zipBaseName) => {
    const zip = new JSZip();

    for (let i = 0; i < fileUris.length; i++) {
      const uri = fileUris[i];
      const filename = `${zipBaseName}_${i + 1}.png`;

      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });

      zip.file(filename, base64, { base64: true });
    }

    const zipBase64 = await zip.generateAsync({ type: "base64" });
    const zipPath = `${FileSystem.documentDirectory}${zipBaseName}.zip`;

    await FileSystem.writeAsStringAsync(zipPath, zipBase64, {
      encoding: "base64",
    });

    return zipPath;
  };

  const handleShare = async () => {
    if (isProcessing) return;

    try {
      setIsProcessing(true);

      const signatureInfo =
        signaturesApplied > 0 ? `_${signaturesApplied}signatures` : "";

      if (exportType === "long" && longImage) {
        const img = await createSingleLongImage();

        const fileName = `${filename.replace(
          /\.pdf$/,
          ""
        )}_long_image${signatureInfo}.png`;

        const shareUri = `${FileSystem.documentDirectory}${fileName}`;
        await FileSystem.copyAsync({ from: img, to: shareUri });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(shareUri, {
            mimeType: "image/png",
            dialogTitle: "Share Long Image",
          });
        }
      } else if (exportType === "pages" && generatedImages.length > 0) {
        const pageUris = [];

        for (const page of generatedImages) {
          const name = `${filename.replace(
            /\.pdf$/,
            ""
          )}_page_${page.pageNumber}${signatureInfo}.png`;

          const saveUri = `${FileSystem.documentDirectory}${name}`;
          await FileSystem.copyAsync({ from: page.uri, to: saveUri });

          pageUris.push(saveUri);
        }

        const zipName = `${filename.replace(/\.pdf$/, "")}_pages${signatureInfo}`;
        const zipPath = await zipFiles(pageUris, zipName);

        await Sharing.shareAsync(zipPath, {
          mimeType: "application/zip",
          dialogTitle: "Share Pages (ZIP)",
        });
      }
    } catch (error) {
      console.error("Share error:", error);
      ToastAndroid.show("Failed to share images", ToastAndroid.SHORT);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveToDevice = async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    const permission = await MediaLibrary.getPermissionsAsync();
    if (permission.status !== "granted") {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        setIsProcessing(false);
        return;
      }
    }

    try {
      const signatureInfo =
        signaturesApplied > 0 ? `_${signaturesApplied}signatures` : "";

      if (exportType === "long" && longImage) {
        const img = await createSingleLongImage();

        const fileName = `${filename.replace(
          /\.pdf$/,
          ""
        )}_long_image${signatureInfo}.png`;

        const saveUri = `${FileSystem.documentDirectory}${fileName}`;
        await FileSystem.copyAsync({ from: img, to: saveUri });

        const asset = await MediaLibrary.createAssetAsync(saveUri);
        await MediaLibrary.createAlbumAsync("PDF Scanner", asset, false);

        ToastAndroid.show("Saved to gallery", ToastAndroid.SHORT);
      } else {
        let count = 0;

        for (const page of generatedImages) {
          const fileName = `${filename.replace(
            /\.pdf$/,
            ""
          )}_page_${page.pageNumber}${signatureInfo}.png`;

          const saveUri = `${FileSystem.documentDirectory}${fileName}`;
          await FileSystem.copyAsync({ from: page.uri, to: saveUri });

          const asset = await MediaLibrary.createAssetAsync(saveUri);
          await MediaLibrary.createAlbumAsync("PDF Scanner", asset, false);

          count++;
        }

        ToastAndroid.show(`${count} images saved`, ToastAndroid.SHORT);
      }
    } catch (err) {
      console.error("Save error:", err);
      ToastAndroid.show("Failed to save images", ToastAndroid.SHORT);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    handleShare,
    handleSaveToDevice,
  };
}
