import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getWorkoutById, logWorkoutSession } from "../services/firestoreService";
import { useAuth } from "../context/AuthContext";

export default function ActiveWorkoutScreen({ route, navigation }) {
  const { workoutId } = route.params;
  const workout = getWorkoutById(workoutId);
  const { user } = useAuth();

  const [currentExIndex, setCurrentExIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const intervalRef = useRef(null);

  const currentExercise = workout?.exercises[currentExIndex];
  const totalExercises = workout?.exercises.length || 0;
  const progress = totalExercises > 0 ? ((currentExIndex) / totalExercises) * 100 : 0;

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function handleNextSet() {
    if (!currentExercise) return;
    if (currentSet < currentExercise.sets) {
      setCurrentSet((s) => s + 1);
    } else {
      // Move to next exercise
      if (currentExIndex < totalExercises - 1) {
        setCurrentExIndex((i) => i + 1);
        setCurrentSet(1);
      } else {
        handleFinish();
      }
    }
  }

  function handlePrevious() {
    if (currentSet > 1) {
      setCurrentSet((s) => s - 1);
    } else if (currentExIndex > 0) {
      const prevEx = workout.exercises[currentExIndex - 1];
      setCurrentExIndex((i) => i - 1);
      setCurrentSet(prevEx.sets);
    }
  }

  async function handleFinish() {
    setIsRunning(false);
    try {
      if (user) {
        await logWorkoutSession(user.uid, {
          workoutId: workout.id,
          workoutTitle: workout.title,
          category: workout.category,
          duration: elapsedSeconds,
          caloriesBurned: workout.calories,
          exercisesCompleted: totalExercises,
        });
      }
    } catch (e) {
      console.log("Error logging session:", e);
    }
    navigation.navigate("ActivitySummary", {
      workoutTitle: workout.title,
      duration: elapsedSeconds,
      calories: workout.calories,
      exercises: totalExercises,
      category: workout.category,
    });
  }

  function handleQuit() {
    Alert.alert("Quit Workout", "Are you sure you want to quit?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Quit",
        style: "destructive",
        onPress: () => {
          setIsRunning(false);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!workout) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleQuit}>
          <MaterialCommunityIcons name="close" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout Progress</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Timer */}
      <View style={styles.timerSection}>
        <Text style={styles.timerText}>{formatTime(elapsedSeconds)}</Text>
        <Text style={styles.timerLabel}>{workout.title}</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {currentExIndex + 1} / {totalExercises} exercises
        </Text>
      </View>

      {/* Current Exercise */}
      <View style={styles.exerciseSection}>
        <View style={styles.exerciseIconContainer}>
          <MaterialCommunityIcons
            name={currentExercise?.icon || "dumbbell"}
            size={60}
            color="#CCFF00"
          />
        </View>
        <Text style={styles.exerciseName}>{currentExercise?.name}</Text>
        <Text style={styles.exerciseMeta}>
          Set {currentSet} of {currentExercise?.sets} •{" "}
          {currentExercise?.reps
            ? `${currentExercise.reps} reps`
            : `${currentExercise?.duration}s hold`}
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={handlePrevious}>
          <MaterialCommunityIcons name="skip-previous" size={32} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.playPauseBtn}
          onPress={() => setIsRunning(!isRunning)}
        >
          <MaterialCommunityIcons
            name={isRunning ? "pause" : "play"}
            size={40}
            color="#000"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={handleNextSet}>
          <MaterialCommunityIcons name="skip-next" size={32} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.finishButton}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>FINISH WORKOUT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    marginBottom: 20,
  },
  headerTitle: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  timerSection: { alignItems: "center", marginBottom: 30 },
  timerText: { fontSize: 64, fontWeight: "bold", color: "#FFF", fontVariant: ["tabular-nums"] },
  timerLabel: { color: "#666", fontSize: 16, marginTop: 4 },
  progressContainer: { paddingHorizontal: 24, marginBottom: 40 },
  progressBar: {
    height: 6,
    backgroundColor: "#333",
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: 6,
    backgroundColor: "#CCFF00",
    borderRadius: 3,
  },
  progressText: { color: "#666", fontSize: 13, textAlign: "center" },
  exerciseSection: { alignItems: "center", flex: 1, justifyContent: "center" },
  exerciseIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 3,
    borderColor: "#CCFF00",
  },
  exerciseName: { color: "#FFF", fontSize: 24, fontWeight: "bold", marginBottom: 8 },
  exerciseMeta: { color: "#AAA", fontSize: 16 },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
    paddingBottom: 30,
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
  },
  playPauseBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#CCFF00",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomNav: { padding: 20, paddingBottom: 36 },
  finishButton: {
    backgroundColor: "#1A1A1A",
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CCFF00",
  },
  finishButtonText: { color: "#CCFF00", fontSize: 16, fontWeight: "bold" },
});
