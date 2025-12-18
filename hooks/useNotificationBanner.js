// hooks/useNotificationBanner.js
import { useState, useEffect, useRef } from "react";
import { Animated } from "react-native";

export default function useNotificationBanner(signaturesApplied) {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (signaturesApplied > 0) {
      setShowNotification(true);

      // Slide down
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();

      // Auto-hide after 2 seconds
      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 400,
          useNativeDriver: true,
        }).start(() => setShowNotification(false));
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [signaturesApplied]);

  return {
    showNotification,
    slideAnim,
  };
}
