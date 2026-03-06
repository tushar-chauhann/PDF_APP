import React, { useContext } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { AppContext } from "../context/AppContext";

export default function PolicyScreen({ navigation }) {
  const { darkMode, theme } = useContext(AppContext);

  const bgColor = darkMode ? theme.background : "#F2F2F7";
  const cardColor = darkMode ? theme.card : "#FFFFFF";
  const textColor = darkMode ? theme.text : "#000000";
  const subTextColor = darkMode ? "#A1A1AA" : "#6B7280";
  const borderColor = darkMode ? theme.border : "#E5E5EA";

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header */}
      <View
        className="w-full flex-row items-center px-4 py-3 mt-11 border-b"
        style={{
          backgroundColor: cardColor,
          borderColor: borderColor,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="p-2 rounded-full mr-3"
        >
          <MaterialIcons
            name="arrow-back-ios"
            size={20}
            color={darkMode ? theme.secondary : "#007AFF"}
          />
        </TouchableOpacity>
        <Text
          className="text-lg font-semibold"
          style={{ color: textColor }}
        >
          Privacy Policy
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View
          className="rounded-2xl p-6 mb-4"
          style={{ backgroundColor: cardColor }}
        >
          <Text className="text-xl font-bold mb-4" style={{ color: textColor }}>
            Privacy Policy
          </Text>
          <Text className="text-sm mb-6" style={{ color: subTextColor }}>
            Last updated: January 2025
          </Text>

          <View className="space-y-6">
            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                1. Information We Collect
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                We collect information you provide directly to us, such as when
                you create an account, upload documents, or contact us for
                support. This may include your name, email address, and the
                documents you choose to process through our app.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                2. How We Use Your Information
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                We use the information we collect to provide, maintain, and
                improve our services, process your documents, communicate with
                you, and ensure the security of our platform.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                3. Document Storage and Security
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                Your documents are stored securely on our servers with
                industry-standard encryption. We implement appropriate technical
                and organizational measures to protect your personal information
                against unauthorized access, alteration, disclosure, or
                destruction.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                4. Data Sharing
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                We do not sell, trade, or otherwise transfer your personal
                information to third parties without your consent, except as
                described in this policy or as required by law.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                5. Data Retention
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                We retain your documents and personal information for as long as
                your account is active or as needed to provide you services. You
                may delete your documents at any time through the app interface.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                6. Your Rights
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                You have the right to access, update, or delete your personal
                information. You may also request that we restrict or stop
                processing your data. Contact us at probey07@gmail.com to
                exercise these rights.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                7. Children's Privacy
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                Our service is not intended for children under 13 years of age.
                We do not knowingly collect personal information from children
                under 13.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                8. Changes to This Policy
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                We may update this privacy policy from time to time. We will
                notify you of any changes by posting the new policy on this page
                and updating the "Last updated" date.
              </Text>
            </View>

            <View>
              <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>
                9. Contact Us
              </Text>
              <Text className="text-base leading-6" style={{ color: subTextColor }}>
                If you have any questions about this Privacy Policy, please
                contact us at:
                {"\n\n"}Email: probey07@gmail.com
                {"\n"}Company: Probey
                {"\n"}Made with ❤️ from India
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
