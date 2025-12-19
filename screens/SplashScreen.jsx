import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, Text } from "react-native";
import { getUserData } from "../utils/localStorage";
import { useNavigation } from "@react-navigation/native";

export default function SplashScreen() {
    const navigation = useNavigation();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.5)).current;

    useEffect(() => {
        // Start Animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();

        const init = async () => {
            // Wait for 3 seconds
            await new Promise((resolve) => setTimeout(resolve, 4000));

            // Check for user token
            const userData = await getUserData();
            if (userData?.token) {
                navigation.replace("Tabs");
            } else {
                navigation.replace("Login");
            }
        };

        init();
    }, []);

    return (
        <View style={styles.container}>
            <Animated.Image
                source={require("../assets/splashlogo.jpeg")}
                style={[
                    styles.logo,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
                resizeMode="contain"
            />
            <Text style={styles.text}>Welcome</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#2F364F",
        alignItems: "center",
        justifyContent: "center",
    },
    logo: {
        width: 200,
        height: 200,
        marginBottom: 20,
        borderRadius: 100, // Optional: makes it look nicer if it's square
    },
    text: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#ffffff",
    },
});
