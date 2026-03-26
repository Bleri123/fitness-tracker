import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { useAuth } from "../context/AuthContext";
import { getRecentSessions } from "../services/firestoreService";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

const ActivityCard = ({ title, time, type, icon }) => (
  <View style={styles.activityCard}>
    <View style={styles.activityInfo}>
      <View style={styles.activityIconWrapper}>
        <MaterialCommunityIcons name={icon} size={24} color="#CCFF00" />
      </View>
      <View>
        <Text style={styles.activityTitle}>{title}</Text>
        <Text style={styles.activityType}>{type}</Text>
      </View>
    </View>
    <Text style={styles.activityTime}>{time}</Text>
  </View>
);

export default function DashboardScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [sessions, setSessions] = useState([]);

  const displayName = user?.displayName || "Athlete";
  const firstName = displayName.split(" ")[0];

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [])
  );

  async function loadSessions() {
    if (!user) return;
    try {
      const data = await getRecentSessions(user.uid, 5);
      setSessions(data);
    } catch (e) {
      console.log("Error loading sessions:", e);
    }
  }

  function formatSessionTime(timestamp) {
    if (!timestamp?.toDate) return "";
    return timestamp.toDate().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const totalCalories = sessions.reduce((s, ses) => s + (ses.caloriesBurned || 0), 0);
  const totalMinutes = sessions.reduce(
    (s, ses) => s + Math.floor((ses.duration || 0) / 60),
    0
  );

  const chartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: [20, 45, 28, 80, 99, 43, 50],
        color: (opacity = 1) => `rgba(204, 255, 0, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {firstName}!</Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate("Profile")}
          >
            <MaterialCommunityIcons
              name="account-circle-outline"
              size={32}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.circularProgressContainer}>
            <View style={styles.circularProgress}>
              <Text style={styles.progressValue}>8,240</Text>
              <Text style={styles.progressGoal}>/ 10,000 steps</Text>
            </View>
          </View>
          <View style={styles.miniStats}>
            <View style={styles.miniStatItem}>
              <Text style={styles.miniStatValue}>{totalCalories || 450}</Text>
              <Text style={styles.miniStatLabel}>kcal</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.miniStatItem}>
              <Text style={styles.miniStatValue}>12</Text>
              <Text style={styles.miniStatLabel}>km</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.miniStatItem}>
              <Text style={styles.miniStatValue}>{totalMinutes || 45}</Text>
              <Text style={styles.miniStatLabel}>min</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: "#CCFF00" }]}
            onPress={() => navigation.navigate("Workouts")}
          >
            <MaterialCommunityIcons name="plus" size={24} color="#000" />
            <Text style={styles.actionButtonText}>Log Workout</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: "#1A1A1A" }]}
            onPress={() => navigation.navigate("Water")}
          >
            <MaterialCommunityIcons name="water-outline" size={24} color="#CCFF00" />
            <Text style={[styles.actionButtonText, { color: "#FFF" }]}>Log Water</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Activity Overview</Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={chartData}
            width={width - 48}
            height={220}
            chartConfig={{
              backgroundColor: "#1A1A1A",
              backgroundGradientFrom: "#1A1A1A",
              backgroundGradientTo: "#1A1A1A",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(204, 255, 0, ${opacity})`,
              labelColor: (opacity = 1) =>
                `rgba(255, 255, 255, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: "4", strokeWidth: "2", stroke: "#CCFF00" },
            }}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Workouts")}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {sessions.length > 0
          ? sessions.map((ses, idx) => (
              <ActivityCard
                key={ses.id || idx}
                title={ses.workoutTitle || "Workout"}
                time={formatSessionTime(ses.createdAt)}
                type={ses.category || "General"}
                icon={
                  ses.category === "Cardio"
                    ? "run"
                    : ses.category === "Yoga"
                    ? "yoga"
                    : "weight-lifter"
                }
              />
            ))
          : (
            <>
              <ActivityCard title="Morning Run" time="08:30 AM" type="Cardio" icon="run" />
              <ActivityCard title="Yoga Session" time="11:15 AM" type="Flexibility" icon="yoga" />
              <ActivityCard title="Afternoon Gym" time="05:45 PM" type="Strength" icon="weight-lifter" />
            </>
          )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  scrollContent: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 100 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  greeting: { fontSize: 24, fontWeight: "bold", color: "#FFFFFF" },
  date: { fontSize: 14, color: "#AAAAAA", marginTop: 4 },
  profileButton: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  progressSection: {
    backgroundColor: "#1A1A1A",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    marginBottom: 32,
  },
  circularProgressContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 10,
    borderColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  circularProgress: { alignItems: "center" },
  progressValue: { fontSize: 36, fontWeight: "bold", color: "#FFFFFF" },
  progressGoal: { fontSize: 12, color: "#CCFF00", marginTop: 4 },
  miniStats: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  miniStatItem: { alignItems: "center", flex: 1 },
  miniStatValue: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  miniStatLabel: { color: "#666", fontSize: 12, marginTop: 2 },
  divider: { width: 1, height: "60%", backgroundColor: "#333", alignSelf: "center" },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF", marginBottom: 16 },
  quickActions: { flexDirection: "row", gap: 16, marginBottom: 32 },
  actionButton: {
    flex: 1,
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  actionButtonText: { fontSize: 16, fontWeight: "bold" },
  chartContainer: {
    backgroundColor: "#1A1A1A",
    borderRadius: 24,
    padding: 12,
    marginBottom: 32,
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  seeAll: { color: "#CCFF00", fontSize: 14, fontWeight: "600" },
  activityCard: {
    backgroundColor: "#1A1A1A",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  activityInfo: { flexDirection: "row", alignItems: "center", gap: 16 },
  activityIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  activityTitle: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  activityType: { color: "#666", fontSize: 12 },
  activityTime: { color: "#666", fontSize: 12 },
});
