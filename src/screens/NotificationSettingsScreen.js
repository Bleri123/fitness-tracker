import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { getSettings, updateSettings } from "../services/firestoreService";
import { useFocusEffect } from "@react-navigation/native";

export default function NotificationSettingsScreen({ navigation }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    workoutReminders: true,
    waterReminders: true,
    progressUpdates: true,
    achievements: true,
  });

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  async function loadSettings() {
    if (!user) return;
    try {
      const data = await getSettings(user.uid);
      if (data) {
        setSettings((prev) => ({
          ...prev,
          workoutReminders: data.workoutReminders ?? true,
          waterReminders: data.waterReminders ?? true,
          progressUpdates: data.progressUpdates ?? true,
          achievements: data.achievements ?? true,
        }));
      }
    } catch (e) {
      console.log("Error loading settings:", e);
    }
  }

  async function toggleSetting(key) {
    const newValue = !settings[key];
    setSettings((prev) => ({ ...prev, [key]: newValue }));
    try {
      await updateSettings(user.uid, { [key]: newValue });
    } catch (e) {
      // Revert on error
      setSettings((prev) => ({ ...prev, [key]: !newValue }));
    }
  }

  const notifications = [
    {
      icon: "dumbbell",
      label: "Workout Reminders",
      description: "Get reminded to complete your daily workouts",
      key: "workoutReminders",
      color: "#CCFF00",
    },
    {
      icon: "cup-water",
      label: "Water Reminders",
      description: "Stay hydrated with periodic water reminders",
      key: "waterReminders",
      color: "#4ECDC4",
    },
    {
      icon: "chart-line",
      label: "Progress Updates",
      description: "Weekly summaries of your fitness progress",
      key: "progressUpdates",
      color: "#FF6B35",
    },
    {
      icon: "trophy",
      label: "Achievements",
      description: "Get notified when you unlock new achievements",
      key: "achievements",
      color: "#FFD93D",
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.card}>
          {notifications.map((item, idx) => (
            <View
              key={item.key}
              style={[
                styles.notifItem,
                idx < notifications.length - 1 && styles.notifItemBorder,
              ]}
            >
              <View style={[styles.notifIcon, { backgroundColor: `${item.color}20` }]}>
                <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
              </View>
              <View style={styles.notifInfo}>
                <Text style={styles.notifLabel}>{item.label}</Text>
                <Text style={styles.notifDesc}>{item.description}</Text>
              </View>
              <Switch
                value={settings[item.key]}
                onValueChange={() => toggleSetting(item.key)}
                trackColor={{ false: "#333", true: "#CCFF0080" }}
                thumbColor={settings[item.key] ? "#CCFF00" : "#666"}
              />
            </View>
          ))}
        </View>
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
  card: { backgroundColor: "#1A1A1A", borderRadius: 16, overflow: "hidden" },
  notifItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
  },
  notifItemBorder: { borderBottomWidth: 1, borderBottomColor: "#333" },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  notifInfo: { flex: 1, marginRight: 12 },
  notifLabel: { color: "#FFF", fontSize: 16, fontWeight: "600", marginBottom: 4 },
  notifDesc: { color: "#666", fontSize: 12, lineHeight: 16 },
});
