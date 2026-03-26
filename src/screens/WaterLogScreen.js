import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { logWater, getTodayWaterLogs, getSettings } from "../services/firestoreService";
import { useFocusEffect } from "@react-navigation/native";

function showAlert(title, msg) {
  if (Platform.OS === "web") {
    window.alert(`${title}: ${msg}`);
  } else {
    const { Alert } = require("react-native");
    Alert.alert(title, msg);
  }
}

const QUICK_AMOUNTS = [150, 250, 350, 500];

export default function WaterLogScreen() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [dailyGoal, setDailyGoal] = useState(2500);
  const [loading, setLoading] = useState(false);

  const totalToday = logs.reduce((sum, l) => sum + (l.amount || 0), 0);
  const progressPercent = Math.min((totalToday / dailyGoal) * 100, 100);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    if (!user) return;
    try {
      const waterLogs = await getTodayWaterLogs(user.uid);
      setLogs(waterLogs);
    } catch (e) {
      console.log("Error loading water logs:", e);
    }
    try {
      const settings = await getSettings(user.uid);
      if (settings?.dailyWaterGoal) setDailyGoal(settings.dailyWaterGoal);
    } catch (e) {
      console.log("Error loading settings:", e);
    }
  }

  async function handleAddWater(amount) {
    if (!user || loading) return;
    setLoading(true);
    try {
      await logWater(user.uid, amount);
      await loadData();
    } catch (e) {
      console.log("Error adding water:", e);
      showAlert("Error", "Failed to log water. Please try again.");
    }
    setLoading(false);
  }

  function formatLogTime(timestamp) {
    if (!timestamp?.toDate) return "";
    const d = timestamp.toDate();
    return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Water Log</Text>
        </View>

        {/* Circular Progress */}
        <View style={styles.progressSection}>
          <View style={styles.circleOuter}>
            <View style={styles.circleInner}>
              <Text style={styles.progressValue}>{totalToday.toLocaleString()}</Text>
              <Text style={styles.progressUnit}>ml</Text>
            </View>
          </View>
          <Text style={styles.goalText}>
            {Math.round(progressPercent)}% of daily goal reached
          </Text>
          <Text style={styles.goalSubtext}>Goal: {dailyGoal.toLocaleString()} ml</Text>
        </View>

        {/* Quick Add */}
        <Text style={styles.sectionTitle}>Quick Add</Text>
        <View style={styles.quickAddRow}>
          {QUICK_AMOUNTS.map((amount) => (
            <TouchableOpacity
              key={amount}
              style={styles.quickAddBtn}
              onPress={() => handleAddWater(amount)}
              disabled={loading}
            >
              <MaterialCommunityIcons name="cup-water" size={20} color="#CCFF00" />
              <Text style={styles.quickAddText}>{amount}ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's History */}
        <Text style={styles.sectionTitle}>Today&apos;s Intake</Text>
        {logs.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="water-off" size={40} color="#333" />
            <Text style={styles.emptyText}>No water logged yet today</Text>
          </View>
        ) : (
          logs.map((log, idx) => (
            <View key={log.id || idx} style={styles.logCard}>
              <View style={styles.logInfo}>
                <MaterialCommunityIcons name="cup-water" size={20} color="#4ECDC4" />
                <Text style={styles.logAmount}>{log.amount} ml</Text>
              </View>
              <Text style={styles.logTime}>{formatLogTime(log.createdAt)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContent: { paddingTop: 60, paddingBottom: 100 },
  header: { paddingHorizontal: 24, marginBottom: 24 },
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#FFF" },
  progressSection: {
    alignItems: "center",
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  circleOuter: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 10,
    borderColor: "#CCFF00",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  circleInner: { alignItems: "center" },
  progressValue: { fontSize: 40, fontWeight: "bold", color: "#FFF" },
  progressUnit: { fontSize: 16, color: "#CCFF00", marginTop: 2 },
  goalText: { color: "#AAA", fontSize: 15, marginBottom: 4 },
  goalSubtext: { color: "#666", fontSize: 13 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  quickAddRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 32,
  },
  quickAddBtn: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#333",
  },
  quickAddText: { color: "#FFF", fontSize: 13, fontWeight: "600" },
  emptyState: {
    alignItems: "center",
    padding: 40,
    gap: 12,
  },
  emptyText: { color: "#666", fontSize: 14 },
  logCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    marginHorizontal: 24,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  logInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  logAmount: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  logTime: { color: "#666", fontSize: 13 },
});
