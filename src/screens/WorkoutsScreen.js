import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getDefaultWorkouts, getWorkoutCategories } from "../services/firestoreService";

const CATEGORIES = ["All", ...getWorkoutCategories()];

export default function WorkoutsScreen({ navigation }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const workouts = getDefaultWorkouts();

  const filtered =
    activeCategory === "All"
      ? workouts
      : workouts.filter((w) => w.category === activeCategory);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Library</Text>
          <TouchableOpacity>
            <MaterialCommunityIcons name="magnify" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                activeCategory === cat && styles.categoryChipActive,
              ]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Featured Workout */}
        {filtered.length > 0 && (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() =>
              navigation.navigate("WorkoutDetails", { workoutId: filtered[0].id })
            }
          >
            <View style={styles.featuredImagePlaceholder}>
              <MaterialCommunityIcons
                name={filtered[0].image}
                size={60}
                color="#CCFF00"
              />
            </View>
            <View style={styles.featuredOverlay}>
              <View style={styles.featuredBadge}>
                <Text style={styles.featuredBadgeText}>{filtered[0].difficulty}</Text>
              </View>
              <Text style={styles.featuredTitle}>{filtered[0].title}</Text>
              <View style={styles.featuredStats}>
                <View style={styles.featuredStat}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color="#CCC" />
                  <Text style={styles.featuredStatText}>{filtered[0].duration} min</Text>
                </View>
                <View style={styles.featuredStat}>
                  <MaterialCommunityIcons name="fire" size={14} color="#CCC" />
                  <Text style={styles.featuredStatText}>{filtered[0].calories} kcal</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Workout List */}
        <Text style={styles.sectionTitle}>All Workouts</Text>
        {filtered.map((workout) => (
          <TouchableOpacity
            key={workout.id}
            style={styles.workoutCard}
            onPress={() =>
              navigation.navigate("WorkoutDetails", { workoutId: workout.id })
            }
          >
            <View style={styles.workoutIconContainer}>
              <MaterialCommunityIcons
                name={workout.image}
                size={32}
                color="#CCFF00"
              />
            </View>
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutTitle}>{workout.title}</Text>
              <Text style={styles.workoutMeta}>
                {workout.category} • {workout.duration} min
              </Text>
            </View>
            <View style={styles.workoutDifficulty}>
              <Text style={styles.difficultyText}>{workout.difficulty}</Text>
            </View>
          </TouchableOpacity>
        ))}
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
    marginBottom: 20,
  },
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#FFF" },
  categoryScroll: { marginBottom: 20 },
  categoryContainer: { paddingHorizontal: 24, gap: 10 },
  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#333",
  },
  categoryChipActive: { backgroundColor: "#CCFF00", borderColor: "#CCFF00" },
  categoryText: { color: "#AAA", fontSize: 14, fontWeight: "600" },
  categoryTextActive: { color: "#000" },
  featuredCard: {
    marginHorizontal: 24,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#1A1A1A",
    marginBottom: 24,
  },
  featuredImagePlaceholder: {
    height: 180,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  featuredOverlay: { padding: 16 },
  featuredBadge: {
    backgroundColor: "#CCFF0030",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  featuredBadgeText: { color: "#CCFF00", fontSize: 11, fontWeight: "bold" },
  featuredTitle: { color: "#FFF", fontSize: 20, fontWeight: "bold", marginBottom: 8 },
  featuredStats: { flexDirection: "row", gap: 16 },
  featuredStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  featuredStatText: { color: "#CCC", fontSize: 13 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  workoutCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  workoutIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  workoutInfo: { flex: 1 },
  workoutTitle: { color: "#FFF", fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  workoutMeta: { color: "#666", fontSize: 13 },
  workoutDifficulty: {
    backgroundColor: "#CCFF0020",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: { color: "#CCFF00", fontSize: 11, fontWeight: "bold" },
});
