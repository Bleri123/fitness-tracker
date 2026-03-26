import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, updateUserProfile } from "../services/firestoreService";
import { updateProfile } from "firebase/auth";
import { auth } from "../services/firebase";
import { useFocusEffect } from "@react-navigation/native";

function showAlert(title, message, onOk) {
  if (Platform.OS === "web") {
    window.alert(`${title}: ${message}`);
    if (onOk) onOk();
  } else {
    const { Alert } = require("react-native");
    Alert.alert(title, message, onOk ? [{ text: "OK", onPress: onOk }] : undefined);
  }
}

export default function EditProfileScreen({ navigation }) {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.displayName || "");
  const [phone, setPhone] = useState("");
  const [heightVal, setHeightVal] = useState("");
  const [weightVal, setWeightVal] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  async function loadProfile() {
    if (!user) { setInitialLoading(false); return; }
    // Always start with Auth data
    setFullName(user.displayName || "");
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setFullName(profile.fullName || user.displayName || "");
        setPhone(profile.phone || "");
        setHeightVal(profile.height?.toString() || "");
        setWeightVal(profile.weight?.toString() || "");
        setFitnessGoal(profile.fitnessGoal || "");
      }
    } catch (e) {
      console.log("Error loading profile (using Auth data):", e);
      // Auth data is already set above, so form is still usable
    }
    setInitialLoading(false);
  }

  async function handleSave() {
    if (!fullName.trim()) {
      showAlert("Error", "Name is required.");
      return;
    }
    setLoading(true);
    try {
      // Update Firebase Auth displayName
      await updateProfile(auth.currentUser, { displayName: fullName.trim() });

      // Update Firestore profile
      await updateUserProfile(user.uid, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        height: heightVal ? parseFloat(heightVal) : null,
        weight: weightVal ? parseFloat(weightVal) : null,
        fitnessGoal: fitnessGoal.trim(),
      });

      showAlert("Success", "Profile updated successfully!", () => navigation.goBack());
    } catch (e) {
      console.log("Save profile error:", e);
      showAlert("Error", "Failed to update profile. Please try again.");
    }
    setLoading(false);
  }

  if (initialLoading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#CCFF00" />
      </View>
    );
  }

  const fields = [
    { label: "Full Name", value: fullName, setter: setFullName, icon: "account-outline", keyboard: "default", placeholder: "Enter your name" },
    { label: "Email", value: user?.email || "", setter: null, icon: "email-outline", keyboard: "email-address", disabled: true, placeholder: "Email" },
    { label: "Phone", value: phone, setter: setPhone, icon: "phone-outline", keyboard: "phone-pad", placeholder: "Enter phone number" },
    { label: "Height (cm)", value: heightVal, setter: setHeightVal, icon: "human-male-height", keyboard: "decimal-pad", placeholder: "e.g. 175" },
    { label: "Weight (kg)", value: weightVal, setter: setWeightVal, icon: "scale-bathroom", keyboard: "decimal-pad", placeholder: "e.g. 70" },
    { label: "Fitness Goal", value: fitnessGoal, setter: setFitnessGoal, icon: "target", keyboard: "default", placeholder: "e.g. Lose weight, Build muscle" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account" size={48} color="#CCFF00" />
          </View>
          <TouchableOpacity style={styles.changePhotoBtn}>
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        {fields.map((field, idx) => (
          <View key={idx} style={styles.inputContainer}>
            <Text style={styles.label}>{field.label}</Text>
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons
                name={field.icon}
                size={20}
                color="#666"
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, field.disabled && styles.inputDisabled]}
                value={field.value}
                onChangeText={field.setter || undefined}
                keyboardType={field.keyboard}
                editable={!field.disabled}
                placeholder={field.placeholder}
                placeholderTextColor="#666"
              />
            </View>
          </View>
        ))}

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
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
    marginBottom: 24,
  },
  headerTitle: { color: "#FFF", fontSize: 20, fontWeight: "bold" },
  avatarSection: { alignItems: "center", marginBottom: 30 },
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
  changePhotoBtn: {
    backgroundColor: "#1A1A1A",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  changePhotoText: { color: "#CCFF00", fontSize: 14, fontWeight: "600" },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, color: "#FFF", marginBottom: 8 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, color: "#FFF", fontSize: 16 },
  inputDisabled: { color: "#666" },
  saveButton: {
    backgroundColor: "#CCFF00",
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: { opacity: 0.7 },
  saveButtonText: { color: "#000", fontSize: 18, fontWeight: "bold" },
});
