// components/DraggableSignature/hooks/useStampType.js
import { useMemo } from "react";

export default function useStampType(rawSig) {
  const isTextStamp = useMemo(() => {
    if (!rawSig) return null;

    // Already an object stamp
    if (typeof rawSig === "object" && rawSig.type === "stamp") return rawSig;

    // JSON string stamp
    if (typeof rawSig === "string") {
      const trimmed = rawSig.trim();
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed?.type === "stamp") return parsed;
        } catch {}
      }
    }

    return null;
  }, [rawSig]);

  const { isImageStamp, imageSource } = useMemo(() => {
    if (!rawSig) return { isImageStamp: false, imageSource: null };

    // Case 1: object stamp with uri
    if (typeof rawSig === "object" && rawSig.type === "image" && rawSig.uri) {
      return { isImageStamp: true, imageSource: { uri: rawSig.uri } };
    }

    // Case 2: rawSig is object with uri
    if (typeof rawSig === "object" && rawSig.uri) {
      return { isImageStamp: true, imageSource: { uri: rawSig.uri } };
    }

    // Case 3: rawSig is string URL/path
    if (typeof rawSig === "string") {
      const s = rawSig.trim();

      const schemeMatch = s.match(/^[a-z0-9+-]+:/i);
      const acceptedSchemes = [
        "file:",
        "content:",
        "http:",
        "https:",
        "data:",
        "blob:",
        "ph:",
        "assets-library:",
      ];

      if (schemeMatch && acceptedSchemes.includes(schemeMatch[0].toLowerCase()))
        return { isImageStamp: true, imageSource: { uri: s } };

      if (s.startsWith("/")) return { isImageStamp: true, imageSource: { uri: s } };
    }

    return { isImageStamp: false, imageSource: null };
  }, [rawSig]);

  return { isTextStamp, isImageStamp, imageSource };
}
