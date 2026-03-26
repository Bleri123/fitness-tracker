import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function WorkoutCard({ title, duration, calories, image, level }) {
  return (
    <TouchableOpacity style={styles.card}>
      <View style={styles.imagePlaceholder}>
        <MaterialCommunityIcons name="weight-lifter" size={40} color="#CCFF00" />
      </View>
      <View style={styles.content}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{level}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="clock-outline" size={14} color="#666" />
            <Text style={styles.statText}>{duration} min</Text>
          </View>
          <View style={styles.stat}>
            <MaterialCommunityIcons name="fire" size={14} color="#666" />
            <Text style={styles.statText}>{calories} kcal</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    flexDirection: 'row',
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 12,
    flex: 1,
    justifyContent: 'center',
  },
  levelBadge: {
    backgroundColor: '#CCFF0020',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  levelText: {
    color: '#CCFF00',
    fontSize: 10,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: '#666',
    fontSize: 12,
  },
});
