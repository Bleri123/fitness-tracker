import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAMF1xHyUZDAga2YCKHQHnJRnYTqMNIvtM",
  authDomain: "fitness-tracker-b4b75.firebaseapp.com",
  projectId: "fitness-tracker-b4b75",
  storageBucket: "fitness-tracker-b4b75.firebasestorage.app",
  messagingSenderId: "885937257905",
  appId: "1:885937257905:web:5d72b9009672a957d4d190",
  measurementId: "G-ZC3WPJ1080",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Timeout wrapper so Firestore calls don't hang forever
export function withTimeout(promise, ms = 5000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Firestore request timed out")), ms)
    ),
  ]);
}

export default app;
