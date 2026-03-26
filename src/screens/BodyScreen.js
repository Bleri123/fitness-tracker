import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";
import { useAuth } from "../context/AuthContext";
import { logBodyMeasurement, getBodyMeasurements } from "../services/firestoreService";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function BodyScreen() {
  const { user } = useAuth();
  const [measurements, setMeasurements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [loading, setLoading] = useState(false);

  const latest = measurements[0] || {};
  const bmi =
    latest.weight && latest.height
      ? (latest.weight / ((latest.height / 100) ** 2)).toFixed(1)
      : "--";

  const weightHistory = measurements
    .slice(0, 7)
    .reverse()
    .map((m) => m.weight || 0);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    if (!user) return;
    try {
      const data = await getBodyMeasurements(user.uid);
      setMeasurements(data);
    } catch (e) {
      console.log("Error loading body data:", e);
    }
  }

  async function handleSave() {
    if (!weight || !height) {
      Alert.alert("Error", "Please enter both weight and height.");
      return;
    }
    setLoading(true);
    try {
      await logBodyMeasurement(user.uid, {
        weight: parseFloat(weight),
        height: parseFloat(height),
      });
      setWeight("");
      setHeight("");
      setShowForm(false);
      await loadData();
    } catch (e) {
      Alert.alert("Error", "Failed to save measurement.");
    }
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Body</Text>
          <TouchableOpacity onPress={() => setShowForm(!showForm)}>
            <MaterialCommunityIcons
              name={showForm ? "close" : "plus"}
              size={24}
              color="#CCFF00"
            />
          </TouchableOpacity>
        </View>

        {/* Add Form */}
        {showForm && (
          <View style={styles.formCard}>
            <View style={styles.formRow}>
              <View style={styles.formField}>
                <Text style={styles.formLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.formInput}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  placeholder="75.0"
                  placeholderTextColor="#666"
                />
              </View>
              <View style={styles.formField}>
                <Text style={styles.formLabel}>Height (cm)</Text>
                <TextInput
                  style={styles.formInput}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="decimal-pad"
                  placeholder="175"
                  placeholderTextColor="#666"
                />
              </View>
            </View>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? "Saving..." : "Save Measurement"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="scale-bathroom" size={24} color="#CCFF00" />
            <Text style={styles.statValue}>{latest.weight || "--"}</Text>
            <Text style={styles.statLabel}>kg</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="human-male-height" size={24} color="#4ECDC4" />
            <Text style={styles.statValue}>{latest.height || "--"}</Text>
            <Text style={styles.statLabel}>cm</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="heart-pulse" size={24} color="#FF6B35" />
            <Text style={styles.statValue}>{bmi}</Text>
            <Text style={styles.statLabel}>BMI</Text>
          </View>
        </View>

        {/* Weight Chart */}
        {weightHistory.length >= 2 && (
          <>
            <Text style={styles.sectionTitle}>Weight Trend</Text>
            <View style={styles.chartContainer}>
              <LineChart
                data={{
                  labels: weightHistory.map((_, i) => `${i + 1}`),
                  datasets: [
                    {
                      data: weightHistory,
                      color: (opacity = 1) => `rgba(204, 255, 0, ${opacity})`,
                      strokeWidth: 2,
                    },
                  ],
                }}
                width={width - 72}
                height={180}
                chartConfig={{
                  backgroundColor: "#1A1A1A",
                  backgroundGradientFrom: "#1A1A1A",
                  backgroundGradientTo: "#1A1A1A",
                  decimalPlaces: 1,
                  color: (opacity = 1) => `rgba(204, 255, 0, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  propsForDots: { r: "4", strokeWidth: "2", stroke: "#CCFF00" },
                }}
                bezier
                style={{ borderRadius: 16 }}
              />
            </View>
          </>
        )}

        {/* Measurement History */}
        <Text style={styles.sectionTitle}>History</Text>
        {measurements.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="tape-measure" size={40} color="#333" />
            <Text style={styles.emptyText}>No measurements yet</Text>
          </View>
        ) : (
          measurements.slice(0, 10).map((m, idx) => (
            <View key={m.id || idx} style={styles.historyCard}>
              <View>
                <Text style={styles.historyWeight}>{m.weight} kg</Text>
                <Text style={styles.historyHeight}>{m.height} cm • BMI {(m.weight / ((m.height / 100) ** 2)).toFixed(1)}</Text>
              </View>
              <Text style={styles.historyDate}>
                {m.createdAt?.toDate
                  ? m.createdAt.toDate().toLocaleDateString()
                  : ""}
              </Text>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#FFF" },
  formCard: {
    backgroundColor: "#1A1A1A",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  formRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  formField: { flex: 1 },
  formLabel: { color: "#AAA", fontSize: 13, marginBottom: 8 },
  formInput: {
    backgroundColor: "#333",
    borderRadius: 10,
    height: 48,
    paddingHorizontal: 14,
    color: "#FFF",
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#CCFF00",
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: { color: "#000", fontSize: 16, fontWeight: "bold" },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  statValue: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  statLabel: { color: "#666", fontSize: 12 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  chartContainer: {
    backgroundColor: "#1A1A1A",
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 24,
    marginBottom: 24,
    alignItems: "center",
  },
  emptyState: { alignItems: "center", padding: 40, gap: 12 },
  emptyText: { color: "#666", fontSize: 14 },
  historyCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    marginHorizontal: 24,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  historyWeight: { color: "#FFF", fontSize: 16, fontWeight: "600", marginBottom: 2 },
  historyHeight: { color: "#666", fontSize: 13 },
  historyDate: { color: "#666", fontSize: 13 },
});
