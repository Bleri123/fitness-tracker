import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db, withTimeout } from "./firebase";

// ─── WORKOUT TEMPLATES ──────────────────────────────────────
const DEFAULT_WORKOUTS = [
  {
    id: "hiit-power-blast",
    title: "HIIT Power Blast",
    category: "Functional",
    difficulty: "Intermediate",
    duration: 25,
    calories: 320,
    image: "weight-lifter",
    description:
      "High-intensity interval training designed to boost your metabolism and build functional strength.",
    exercises: [
      { name: "Jumping Jacks", sets: 3, reps: 20, duration: null, icon: "jump-rope" },
      { name: "Burpees", sets: 3, reps: 12, duration: null, icon: "human-handsup" },
      { name: "Mountain Climbers", sets: 3, reps: 15, duration: null, icon: "hiking" },
      { name: "Kettlebell Swings", sets: 4, reps: 15, duration: null, icon: "kettlebell" },
      { name: "Plank", sets: 3, reps: null, duration: 45, icon: "human" },
      { name: "Box Jumps", sets: 3, reps: 10, duration: null, icon: "arrow-up-bold" },
    ],
  },
  {
    id: "yoga-flow",
    title: "Yoga Flow",
    category: "Yoga",
    difficulty: "Beginner",
    duration: 30,
    calories: 180,
    image: "yoga",
    description:
      "A gentle yoga flow to improve flexibility, balance, and mindfulness.",
    exercises: [
      { name: "Sun Salutation", sets: 3, reps: 5, duration: null, icon: "white-balance-sunny" },
      { name: "Warrior Pose", sets: 2, reps: null, duration: 30, icon: "human-handsup" },
      { name: "Tree Pose", sets: 2, reps: null, duration: 30, icon: "tree" },
      { name: "Downward Dog", sets: 3, reps: null, duration: 45, icon: "yoga" },
      { name: "Bridge Pose", sets: 3, reps: null, duration: 30, icon: "bridge" },
    ],
  },
  {
    id: "upper-body-strength",
    title: "Upper Body Strength",
    category: "Strength",
    difficulty: "Advanced",
    duration: 40,
    calories: 400,
    image: "arm-flex",
    description:
      "Build upper body power with this comprehensive chest, back, and arms workout.",
    exercises: [
      { name: "Push Ups", sets: 4, reps: 15, duration: null, icon: "human-handsdown" },
      { name: "Pull Ups", sets: 4, reps: 10, duration: null, icon: "arm-flex" },
      { name: "Dumbbell Rows", sets: 3, reps: 12, duration: null, icon: "dumbbell" },
      { name: "Shoulder Press", sets: 3, reps: 12, duration: null, icon: "weight-lifter" },
      { name: "Bicep Curls", sets: 3, reps: 15, duration: null, icon: "arm-flex" },
      { name: "Tricep Dips", sets: 3, reps: 12, duration: null, icon: "seat-recline-extra" },
    ],
  },
  {
    id: "crossfit-challenge",
    title: "CrossFit Challenge",
    category: "Crossfit",
    difficulty: "Advanced",
    duration: 35,
    calories: 450,
    image: "weight-lifter",
    description:
      "An intense CrossFit-style workout combining strength, cardio and endurance.",
    exercises: [
      { name: "Thrusters", sets: 4, reps: 12, duration: null, icon: "dumbbell" },
      { name: "Box Jumps", sets: 4, reps: 15, duration: null, icon: "arrow-up-bold" },
      { name: "Deadlifts", sets: 4, reps: 10, duration: null, icon: "weight-lifter" },
      { name: "Rope Climbs", sets: 3, reps: 3, duration: null, icon: "rope" },
      { name: "Wall Balls", sets: 3, reps: 20, duration: null, icon: "basketball" },
    ],
  },
  {
    id: "balance-core",
    title: "Balance & Core",
    category: "Balance",
    difficulty: "Intermediate",
    duration: 20,
    calories: 200,
    image: "human-handsup",
    description:
      "Improve your stability and core strength with targeted balance exercises.",
    exercises: [
      { name: "Single Leg Stand", sets: 3, reps: null, duration: 30, icon: "human-handsup" },
      { name: "Plank", sets: 3, reps: null, duration: 60, icon: "human" },
      { name: "Russian Twists", sets: 3, reps: 20, duration: null, icon: "rotate-3d-variant" },
      { name: "Dead Bug", sets: 3, reps: 12, duration: null, icon: "bug" },
      { name: "Bird Dog", sets: 3, reps: 10, duration: null, icon: "bird" },
    ],
  },
  {
    id: "morning-run",
    title: "Morning Run Plan",
    category: "Cardio",
    difficulty: "Beginner",
    duration: 30,
    calories: 300,
    image: "run",
    description: "A structured running plan perfect for starting your day with energy.",
    exercises: [
      { name: "Warm Up Walk", sets: 1, reps: null, duration: 300, icon: "walk" },
      { name: "Light Jog", sets: 1, reps: null, duration: 600, icon: "run-fast" },
      { name: "Sprint Intervals", sets: 5, reps: null, duration: 60, icon: "run" },
      { name: "Cool Down Walk", sets: 1, reps: null, duration: 300, icon: "walk" },
    ],
  },
];

export function getDefaultWorkouts() {
  return DEFAULT_WORKOUTS;
}

export function getWorkoutById(workoutId) {
  return DEFAULT_WORKOUTS.find((w) => w.id === workoutId) || null;
}

export function getWorkoutCategories() {
  const cats = [...new Set(DEFAULT_WORKOUTS.map((w) => w.category))];
  return cats;
}

// ─── WORKOUT SESSIONS (logged completed workouts) ──────────
export async function logWorkoutSession(userId, sessionData) {
  const ref = collection(db, "users", userId, "sessions");
  return withTimeout(addDoc(ref, {
    ...sessionData,
    createdAt: serverTimestamp(),
  }));
}

export async function getRecentSessions(userId, count = 10) {
  const ref = collection(db, "users", userId, "sessions");
  const q = query(ref, orderBy("createdAt", "desc"), limit(count));
  const snap = await withTimeout(getDocs(q));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─── WATER LOGS ─────────────────────────────────────────────
export async function logWater(userId, amount) {
  const ref = collection(db, "users", userId, "waterLogs");
  return withTimeout(addDoc(ref, {
    amount,
    createdAt: serverTimestamp(),
  }));
}

export async function getTodayWaterLogs(userId) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const ref = collection(db, "users", userId, "waterLogs");
  // Simple query — no composite index needed
  const q = query(ref, orderBy("createdAt", "desc"), limit(50));
  const snap = await withTimeout(getDocs(q));
  // Filter today's logs client-side
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((log) => {
      if (!log.createdAt?.toDate) return true; // include pending writes
      return log.createdAt.toDate() >= startOfDay;
    });
}

// ─── BODY MEASUREMENTS ─────────────────────────────────────
export async function logBodyMeasurement(userId, data) {
  const ref = collection(db, "users", userId, "bodyLogs");
  return withTimeout(addDoc(ref, {
    ...data,
    createdAt: serverTimestamp(),
  }));
}

export async function getBodyMeasurements(userId, count = 30) {
  const ref = collection(db, "users", userId, "bodyLogs");
  const q = query(ref, orderBy("createdAt", "desc"), limit(count));
  const snap = await withTimeout(getDocs(q));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─── USER PROFILE ───────────────────────────────────────────
export async function getUserProfile(userId) {
  const ref = doc(db, "users", userId);
  const snap = await withTimeout(getDoc(ref));
  return snap.exists() ? snap.data() : null;
}

export async function updateUserProfile(userId, data) {
  const ref = doc(db, "users", userId);
  return withTimeout(setDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  }, { merge: true }));
}

// ─── SETTINGS ───────────────────────────────────────────────
export async function getSettings(userId) {
  const ref = doc(db, "users", userId, "settings", "preferences");
  const snap = await withTimeout(getDoc(ref));
  if (snap.exists()) return snap.data();
  // defaults
  const defaults = {
    workoutReminders: true,
    waterReminders: true,
    progressUpdates: true,
    achievements: true,
    units: "metric",
    dailyWaterGoal: 2500,
    dailyStepGoal: 10000,
  };
  await withTimeout(setDoc(ref, defaults));
  return defaults;
}

export async function updateSettings(userId, data) {
  const ref = doc(db, "users", userId, "settings", "preferences");
  return withTimeout(setDoc(ref, data, { merge: true }));
}
