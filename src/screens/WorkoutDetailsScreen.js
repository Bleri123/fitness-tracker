import React from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getWorkoutById } from "../services/firestoreService";

export default function WorkoutDetailsScreen({ route, navigation }) {
  const { workoutId } = route.params;
  const workout = getWorkoutById(workoutId);

  if (!workout) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "#FFF", textAlign: "center", marginTop: 100 }}>
          Workout not found.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View style={styles.heroSection}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.heroImagePlaceholder}>
            <MaterialCommunityIcons name={workout.image} size={80} color="#CCFF00" />
          </View>
        </View>

        {/* Workout Info */}
        <View style={styles.infoSection}>
          <Text style={styles.title}>{workout.title}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="clock-outline" size={20} color="#CCFF00" />
              <Text style={styles.statValue}>{workout.duration}</Text>
              <Text style={styles.statLabel}>min</Text>
            </View>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="fire" size={20} color="#CCFF00" />
              <Text style={styles.statValue}>{workout.calories}</Text>
              <Text style={styles.statLabel}>kcal</Text>
            </View>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="dumbbell" size={20} color="#CCFF00" />
              <Text style={styles.statValue}>{workout.exercises.length}</Text>
              <Text style={styles.statLabel}>exercises</Text>
            </View>
          </View>

          <View style={styles.difficultyRow}>
            <Text style={styles.difficultyLabel}>Difficulty</Text>
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>{workout.difficulty}</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>{workout.description}</Text>

          <Text style={styles.sectionLabel}>Exercises</Text>
          {workout.exercises.map((ex, idx) => (
            <View key={idx} style={styles.exerciseCard}>
              <View style={styles.exerciseIndex}>
                <Text style={styles.exerciseIndexText}>{idx + 1}</Text>
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{ex.name}</Text>
                <Text style={styles.exerciseMeta}>
                  {ex.sets} sets •{" "}
                  {ex.reps ? `${ex.reps} reps` : `${ex.duration}s hold`}
                </Text>
              </View>
              <MaterialCommunityIcons name={ex.icon || "dumbbell"} size={24} color="#666" />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Start Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => navigation.navigate("ActiveWorkout", { workoutId: workout.id })}
        >
          <MaterialCommunityIcons name="play" size={24} color="#000" />
          <Text style={styles.startButtonText}>START WORKOUT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContent: { paddingBottom: 120 },
  heroSection: { position: "relative" },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#00000080",
    justifyContent: "center",
    alignItems: "center",
  },
  heroImagePlaceholder: {
    height: 250,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
  },
  infoSection: { padding: 24 },
  title: { fontSize: 28, fontWeight: "bold", color: "#FFF", marginBottom: 20 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  statBox: { alignItems: "center", gap: 4 },
  statValue: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  statLabel: { color: "#666", fontSize: 12 },
  difficultyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  difficultyLabel: { color: "#AAA", fontSize: 16 },
  difficultyBadge: {
    backgroundColor: "#CCFF0030",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  difficultyText: { color: "#CCFF00", fontWeight: "bold", fontSize: 13 },
  sectionLabel: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 8,
  },
  description: { color: "#AAA", fontSize: 14, lineHeight: 22, marginBottom: 20 },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  exerciseIndex: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#CCFF0020",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  exerciseIndexText: { color: "#CCFF00", fontWeight: "bold", fontSize: 14 },
  exerciseInfo: { flex: 1 },
  exerciseName: { color: "#FFF", fontSize: 15, fontWeight: "600", marginBottom: 2 },
  exerciseMeta: { color: "#666", fontSize: 12 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 36,
    backgroundColor: "#000",
    borderTopWidth: 1,
    borderTopColor: "#1A1A1A",
  },
  startButton: {
    backgroundColor: "#CCFF00",
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  startButtonText: { color: "#000", fontSize: 18, fontWeight: "bold" },
});
