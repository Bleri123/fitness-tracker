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
import { getUserProfile, getRecentSessions } from "../services/firestoreService";
import { useFocusEffect } from "@react-navigation/native";

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ workouts: 0, calories: 0, streak: 0 });

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  async function loadProfile() {
    if (!user) return;
    try {
      const [profileData, sessions] = await Promise.all([
        getUserProfile(user.uid),
        getRecentSessions(user.uid, 100),
      ]);
      setProfile(profileData);
      const totalCalories = sessions.reduce((s, ses) => s + (ses.caloriesBurned || 0), 0);
      setStats({
        workouts: sessions.length,
        calories: totalCalories,
        streak: Math.min(sessions.length, 7),
      });
    } catch (e) {
      console.log("Error loading profile:", e);
    }
  }

  function handleLogout() {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to log out?")) {
        logout();
      }
    } else {
      const { Alert } = require("react-native");
      Alert.alert("Logout", "Are you sure you want to log out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: () => logout() },
      ]);
    }
  }

  const displayName = user?.displayName || profile?.fullName || "Athlete";

  const menuItems = [
    { icon: "account-edit-outline", label: "Edit Profile", screen: "EditProfile", color: "#CCFF00" },
    { icon: "cog-outline", label: "Settings", screen: "Settings", color: "#4ECDC4" },
    { icon: "bell-outline", label: "Notifications", screen: "NotificationSettings", color: "#FF6B35" },
    { icon: "shield-check-outline", label: "Privacy", screen: null, color: "#9B59B6" },
    { icon: "help-circle-outline", label: "Help & Support", screen: null, color: "#3498DB" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>Profile</Text>

        {/* Avatar + Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account" size={48} color="#CCFF00" />
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.workouts}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.calories.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuSection}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.menuItem}
              onPress={() => item.screen && navigation.navigate(item.screen)}
            >
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#666" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={20} color="#FF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContent: { paddingTop: 60, paddingBottom: 100, paddingHorizontal: 24 },
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#FFF", marginBottom: 24 },
  avatarSection: { alignItems: "center", marginBottom: 24 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 3,
    borderColor: "#CCFF00",
  },
  userName: { color: "#FFF", fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  userEmail: { color: "#666", fontSize: 14 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  statValue: { color: "#FFF", fontSize: 22, fontWeight: "bold", marginBottom: 4 },
  statLabel: { color: "#666", fontSize: 12 },
  menuSection: {
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  menuLabel: { flex: 1, color: "#FFF", fontSize: 16 },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1A1A1A",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FF444440",
  },
  logoutText: { color: "#FF4444", fontSize: 16, fontWeight: "600" },
});
