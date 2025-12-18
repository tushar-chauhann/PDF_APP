import { useMemo } from "react";
import { Dimensions } from "react-native";

export default function useSignaturePosition(signature, isSelected, controlsHidden) {
  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  const getControlsPositionStyle = useMemo(() => {
    if (!signature || !isSelected || controlsHidden) return () => ({});

    return () => {
      const x = signature.position?.x ?? 0;
      const y = signature.position?.y ?? 0;

      const nearTop = y < 150;
      const nearBottom = y > screenHeight - 250;
      const nearRight = x > screenWidth - 250;
      const nearLeft = x < 150;

      if (nearTop)
        return { top: "100%", marginTop: 8, left: 0 };

      if (nearBottom)
        return { bottom: "100%", marginBottom: 8, left: 0 };

      if (nearRight)
        return { right: "0%", marginRight: 8, top: "10%", transform: [{ translateY: -50 }] };

      if (nearLeft)
        return { left: "0%", marginLeft: 8, top: "10%", transform: [{ translateY: -50 }] };

      return { bottom: "100%", marginBottom: 8, left: 0 };
    };
  }, [signature, isSelected, controlsHidden]);

  return { getControlsPositionStyle };
}
