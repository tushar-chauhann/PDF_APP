import { useState, useCallback, useRef } from "react";
import { ToastAndroid } from "react-native";
import { captureRef } from "react-native-view-shot";

export const useSignatureManagement = (safeCurrentPage, pdfSize) => {
    const [signatures, setSignatures] = useState([]);
    const [selectedSignatureId, setSelectedSignatureId] = useState(null);
    const [pendingStamp, setPendingStamp] = useState(null);
    const [showSignature, setShowSignature] = useState(false);
    const [showStamp, setShowStamp] = useState(false);
    const [hideSignatureControls, setHideSignatureControls] = useState(false);

    // Initial normalized position
    const getInitialNormPos = useCallback(() => ({ normX: 0.3, normY: 0.25 }), []);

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

    const handleSaveStamp = (stampData) => {
        setPendingStamp({ id: Date.now(), data: stampData });
    };

    const captureStamp = async (stampGeneratorRef) => {
        if (!pendingStamp || !stampGeneratorRef.current) return;
        try {
            const uri = await captureRef(stampGeneratorRef.current, {
                format: "png",
                quality: 1.0,
                result: "base64",
            });

            const { normX, normY } = getInitialNormPos();
            const newStamp = {
                id: pendingStamp.id,
                signature: `data:image/png;base64,${uri}`,
                scale: 1,
                rotate: 0,
                page: safeCurrentPage,
                normX,
                normY,
            };

            setSignatures((prev) => [...prev, newStamp]);
            setSelectedSignatureId(newStamp.id);
            ToastAndroid.show("Stamp added!", ToastAndroid.SHORT);
        } catch (err) {
            console.error("Stamp generation failed:", err);
        } finally {
            setPendingStamp(null);
        }
    };

    return {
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
        setHideSignatureControls
    };
};
