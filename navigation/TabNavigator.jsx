import { Image, useWindowDimensions } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Screens
import HomeScreen from "../screens/HomeScreen";
import FilesScreen from "../screens/FilesScreen";
import StarredScreen from "../screens/StarredScreen";
import NotificationScreen from "../screens/NotificationScreen";
import ProfileScreen from "../screens/ProfileScreen";

// import PNG icons
import homeIcon from "../assets/home.png";
import documentIcon from "../assets/document.png";
import requestIcon from "../assets/request.png";
import templateIcon from "../assets/template.png";
import profileIcon from "../assets/profile.png"; // Added profile icon

const Tab = createBottomTabNavigator();

//   Bottom Tabs with Apple-style design
export default function TabNavigator() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();

    // Dynamically calculate horizontal margin to cap width at 600px
    const tabWidth = width > 700 ? 600 : width - 70; // 30 margin on each side for phones
    const horizontalMargin = (width - tabWidth) / 2;

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: "#FFFFFF",
                tabBarInactiveTintColor: "#9BA3B5",
                tabBarStyle: {
                    position: "absolute",
                    bottom: insets.bottom + 12, // More consistent floating height
                    left: horizontalMargin,
                    right: horizontalMargin,
                    height: 64, // Refined height for better breathing room
                    backgroundColor: "#2F364F",
                    borderRadius: 32, // Perfectly rounded pill
                    borderTopWidth: 0,
                    elevation: 10,
                    shadowColor: "#000",
                    shadowOpacity: 0.2,
                    shadowOffset: { width: 0, height: 4 },
                    shadowRadius: 10,
                    paddingBottom: 10,
                    paddingTop: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: "700",
                    marginTop: -1, // Tighter spacing to figma
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Image
                            source={homeIcon}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
                            }}
                            resizeMode="contain"
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Documents"
                component={FilesScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Image
                            source={documentIcon}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
                            }}
                            resizeMode="contain"
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Requests"
                component={StarredScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Image
                            source={requestIcon}
                            style={{
                                width: 23,
                                height: 23,
                                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
                            }}
                            resizeMode="contain"
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Templates"
                component={NotificationScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Image
                            source={templateIcon}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
                            }}
                            resizeMode="contain"
                        />
                    ),
                }}
            />

            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <Image
                            source={profileIcon}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? "#FFFFFF" : "#9BA3B5",
                            }}
                            resizeMode="contain"
                        />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}
