import React from "react";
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

const { width } = Dimensions.get("window");

export default function ActivitySummaryScreen({ route, navigation }) {
  const { workoutTitle, duration, calories, exercises, category } =
    route.params || {};

  const durationMin = Math.floor((duration || 0) / 60);
  const durationSec = (duration || 0) % 60;

  const heartRateData = {
    labels: ["0", "5", "10", "15", "20", "25"],
    datasets: [
      {
        data: [72, 110, 145, 160, 138, 95],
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.popToTop()}>
            <MaterialCommunityIcons name="close" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Activity Summary</Text>
          <TouchableOpacity>
            <MaterialCommunityIcons name="share-variant" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Completion Badge */}
        <View style={styles.completionSection}>
          <View style={styles.completionIcon}>
            <MaterialCommunityIcons name="check-circle" size={64} color="#CCFF00" />
          </View>
          <Text style={styles.completionTitle}>Workout Complete!</Text>
          <Text style={styles.completionSubtitle}>{workoutTitle || "Workout"}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="clock-outline" size={24} color="#CCFF00" />
            <Text style={styles.statValue}>
              {durationMin}:{durationSec.toString().padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="fire" size={24} color="#FF6B35" />
            <Text style={styles.statValue}>{calories || 0}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="dumbbell" size={24} color="#4ECDC4" />
            <Text style={styles.statValue}>{exercises || 0}</Text>
            <Text style={styles.statLabel}>Exercises</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="heart-pulse" size={24} color="#FF4444" />
            <Text style={styles.statValue}>142</Text>
            <Text style={styles.statLabel}>Avg BPM</Text>
          </View>
        </View>

        {/* Heart Rate Chart */}
        <Text style={styles.sectionTitle}>Heart Rate</Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={heartRateData}
            width={width - 72}
            height={180}
            chartConfig={{
              backgroundColor: "#1A1A1A",
              backgroundGradientFrom: "#1A1A1A",
              backgroundGradientTo: "#1A1A1A",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(204, 255, 0, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              propsForDots: { r: "3", strokeWidth: "2", stroke: "#CCFF00" },
            }}
            bezier
            style={{ borderRadius: 16 }}
          />
        </View>

        {/* Performance */}
        <Text style={styles.sectionTitle}>Performance Analysis</Text>
        <View style={styles.performanceCard}>
          <View style={styles.performanceRow}>
            <Text style={styles.performanceLabel}>Category</Text>
            <Text style={styles.performanceValue}>{category || "General"}</Text>
          </View>
          <View style={styles.performanceDivider} />
          <View style={styles.performanceRow}>
            <Text style={styles.performanceLabel}>Intensity</Text>
            <Text style={styles.performanceValue}>High</Text>
          </View>
          <View style={styles.performanceDivider} />
          <View style={styles.performanceRow}>
            <Text style={styles.performanceLabel}>Calories/min</Text>
            <Text style={styles.performanceValue}>
              {durationMin > 0 ? Math.round((calories || 0) / durationMin) : 0}
            </Text>
          </View>
        </View>

        {/* Done Button */}
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigation.popToTop()}
        >
          <Text style={styles.doneButtonText}>Done</Text>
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
  headerTitle: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  completionSection: { alignItems: "center", marginBottom: 30 },
  completionIcon: { marginBottom: 16 },
  completionTitle: { fontSize: 28, fontWeight: "bold", color: "#FFF", marginBottom: 4 },
  completionSubtitle: { fontSize: 16, color: "#AAA" },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 30,
  },
  statCard: {
    width: (width - 60) / 2,
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  statValue: { color: "#FFF", fontSize: 24, fontWeight: "bold" },
  statLabel: { color: "#666", fontSize: 13 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 16,
  },
  chartContainer: {
    backgroundColor: "#1A1A1A",
    borderRadius: 20,
    padding: 16,
    marginBottom: 30,
    alignItems: "center",
  },
  performanceCard: {
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
  },
  performanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  performanceLabel: { color: "#AAA", fontSize: 15 },
  performanceValue: { color: "#FFF", fontSize: 15, fontWeight: "600" },
  performanceDivider: { height: 1, backgroundColor: "#333" },
  doneButton: {
    backgroundColor: "#CCFF00",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  doneButtonText: { color: "#000", fontSize: 18, fontWeight: "bold" },
});
