import React from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();

  const settingsSections = [
    {
      title: "General",
      items: [
        { icon: "bell-outline", label: "Notifications", screen: "NotificationSettings", color: "#FF6B35" },
        { icon: "ruler", label: "Units & Measurements", screen: null, color: "#4ECDC4" },
        { icon: "translate", label: "Language", value: "English", screen: null, color: "#3498DB" },
      ],
    },
    {
      title: "Account",
      items: [
        { icon: "shield-lock-outline", label: "Privacy", screen: null, color: "#9B59B6" },
        { icon: "database-outline", label: "Data & Storage", screen: null, color: "#2ECC71" },
        { icon: "cloud-download-outline", label: "Export Data", screen: null, color: "#1ABC9C" },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: "help-circle-outline", label: "Help Center", screen: null, color: "#3498DB" },
        { icon: "message-text-outline", label: "Send Feedback", screen: null, color: "#CCFF00" },
        { icon: "information-outline", label: "About", value: "v1.0.0", screen: null, color: "#95A5A6" },
      ],
    },
  ];

  function handleDeleteAccount() {
    Alert.alert(
      "Delete Account",
      "This action is irreversible. All your data will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => {} },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 24 }} />
        </View>

        {settingsSections.map((section, sIdx) => (
          <View key={sIdx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, iIdx) => (
                <TouchableOpacity
                  key={iIdx}
                  style={[
                    styles.settingItem,
                    iIdx < section.items.length - 1 && styles.settingItemBorder,
                  ]}
                  onPress={() => item.screen && navigation.navigate(item.screen)}
                >
                  <View style={[styles.settingIcon, { backgroundColor: `${item.color}20` }]}>
                    <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
                  </View>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  <View style={styles.settingRight}>
                    {item.value && <Text style={styles.settingValue}>{item.value}</Text>}
                    <MaterialCommunityIcons name="chevron-right" size={18} color="#666" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Danger Zone */}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <MaterialCommunityIcons name="delete-outline" size={20} color="#FF4444" />
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContent: { paddingTop: 60, paddingBottom: 40, paddingHorizontal: 24 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  headerTitle: { color: "#FFF", fontSize: 20, fontWeight: "bold" },
  section: { marginBottom: 24 },
  sectionTitle: { color: "#AAA", fontSize: 13, fontWeight: "600", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 },
  sectionCard: { backgroundColor: "#1A1A1A", borderRadius: 16, overflow: "hidden" },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  settingItemBorder: { borderBottomWidth: 1, borderBottomColor: "#333" },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  settingLabel: { flex: 1, color: "#FFF", fontSize: 16 },
  settingRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingValue: { color: "#666", fontSize: 14 },
  deleteButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1A1A1A",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FF444440",
    marginTop: 8,
  },
  deleteText: { color: "#FF4444", fontSize: 16, fontWeight: "600" },
});
