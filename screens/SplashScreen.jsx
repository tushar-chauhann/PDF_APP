import React, { useEffect, useRef } from "react";
import { View, Image, StatusBar, Animated, Text } from "react-native";

export default function SplashScreen() {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.5)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#2F364F",
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <StatusBar barStyle="light-content" backgroundColor="#2F364F" />

            <Animated.View
                style={{
                    justifyContent: "center",
                    alignItems: "center",
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                }}
            >
                <Image
                    source={require("../assets/splash-logo.png")}
                    style={{ width: 180, height: 180 }}
                    resizeMode="contain"
                />
                <Text
                    style={{
                        color: "#FFFFFF",
                        fontSize: 24,
                        fontWeight: "bold",
                        marginTop: 20,
                        letterSpacing: 2,
                    }}
                >
                    PDF SCANNER
                </Text>
            </Animated.View>
        </View>
    );
}
